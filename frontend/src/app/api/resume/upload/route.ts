import { NextResponse } from "next/server";
import { db } from "@/agent/shared/utils/db";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    let parsedAnalysis: any = {};
    let extractedText = "";

    if (file.type === "application/pdf") {
      const buffer = Buffer.from(await file.arrayBuffer());
      const base64Data = buffer.toString("base64");

      const response = await generateText({
        model: google("gemini-2.5-flash"),
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are an expert ATS (Applicant Tracking System) optimizer and professional recruiter.
Analyze the attached resume PDF.

Identify:
1. Key Strengths (3-5 items)
2. Weaknesses / Areas for improvement (3-5 items)
3. Missing skills or keywords commonly sought after in their industry
4. ATS issues (e.g. formatting, section titles, headers, font warnings, tables, dates format)
5. Actionable suggested improvements, categorizing them by the specific section of the resume.

Return ONLY a structured JSON response matching this schema:
{
  "extractedText": "reconstructed plain-text content of the resume",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "missingSkills": ["string"],
  "atsIssues": ["string"],
  "suggestions": [
    {
      "section": "Specific section (e.g., Work Experience, Education, Skills, Projects, Summary, formatting)",
      "issue": "The issue found",
      "action": "Step-by-step instruction on what to do",
      "example": "A concrete example of what to write or change (if applicable)"
    }
  ]
}
Do not include any extra text or explanation outside the JSON.`
              },
              {
                type: "file",
                data: base64Data,
                mediaType: "application/pdf"
              }
            ]
          }
        ],
        temperature: 0.2,
      });

      const parsed = JSON.parse(response.text.trim().match(/\{[\s\S]*\}/)?.[0] || "{}");
      extractedText = parsed.extractedText || "Extracted PDF resume content";
      parsedAnalysis = {
        strengths: parsed.strengths || [],
        weaknesses: parsed.weaknesses || [],
        missingSkills: parsed.missingSkills || [],
        atsIssues: parsed.atsIssues || [],
        suggestions: parsed.suggestions || []
      };
    } else {
      // For TXT or other files
      extractedText = await file.text();
      
      const response = await generateText({
        model: google("gemini-2.5-flash"),
        prompt: `You are an expert ATS (Applicant Tracking System) optimizer and professional recruiter.
Analyze the following resume text and identify:
1. Key Strengths (3-5 items)
2. Weaknesses / Areas for improvement (3-5 items)
3. Missing skills or keywords commonly sought after in their industry
4. ATS issues (e.g. formatting, section titles, headers, font warnings, tables, dates format)
5. Actionable suggested improvements

Resume Text:
"""
${extractedText}
"""

Return ONLY a structured JSON response matching this schema:
{
  "strengths": ["string"],
  "weaknesses": ["string"],
  "missingSkills": ["string"],
  "atsIssues": ["string"],
  "suggestions": [
    {
      "section": "Specific section (e.g., Work Experience, Education, Skills, Projects, Summary, formatting)",
      "issue": "The issue found",
      "action": "Step-by-step instruction on what to do",
      "example": "A concrete example of what to write or change (if applicable)"
    }
  ]
}
Do not include any extra text or explanation outside the JSON.`,
        temperature: 0.2,
      });

      parsedAnalysis = JSON.parse(response.text.trim().match(/\{[\s\S]*\}/)?.[0] || "{}");
    }

    if (!extractedText || extractedText.trim().length < 20) {
      return NextResponse.json(
        { error: "Resume text content is too short or could not be extracted." },
        { status: 400 }
      );
    }

    // Save resume to database (JSON file or Supabase)
    const newResume = {
      id: randomUUID(),
      user_id: "00000000-0000-0000-0000-000000000000",
      resume_url: "",
      resume_text: extractedText,
      analysis: parsedAnalysis,
      created_at: new Date().toISOString(),
    };

    await db.saveResume(newResume);

    return NextResponse.json({
      success: true,
      resumeId: newResume.id,
      analysis: parsedAnalysis,
    });
  } catch (error: any) {
    console.error("Error uploading/analyzing resume:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process resume upload." },
      { status: 500 }
    );
  }
}
