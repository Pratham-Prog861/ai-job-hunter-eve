import { defineTool } from "eve/tools";
import { z } from "zod";
import { db } from "../../shared/utils/db.js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { randomUUID } from "crypto";

export default defineTool({
  description: "Analyze a resume text to extract strengths, weaknesses, missing skills, ATS issues, and suggested improvements.",
  inputSchema: z.object({
    resumeText: z.string().min(20).describe("The raw text content of the resume"),
    userId: z.string().optional().describe("The user ID to save this resume under (defaults to demo user)")
  }),
  async execute({ resumeText, userId = "00000000-0000-0000-0000-000000000000" }) {
    // 1. Analyze the resume with Gemini 2.5 Flash
    const prompt = `You are an expert ATS (Applicant Tracking System) optimizer and professional recruiter.
Analyze the following resume and identify:
1. Key Strengths (3-5 items)
2. Weaknesses / Areas for improvement (3-5 items)
3. Missing skills or keywords commonly sought after in their industry
4. ATS issues (e.g. formatting, section titles, headers, font warnings, tables, dates format)
5. Actionable suggested improvements, categorizing them by the specific section of the resume.

Resume Text:
"""
${resumeText}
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
Do not include any extra text or explanation outside the JSON.`;

    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: prompt,
      temperature: 0.2,
    });

    const parsedAnalysis = JSON.parse(text.trim().match(/\{.*\}/s)?.[0] || "{}");

    // 2. Save the resume text to the database
    const newResume = {
      id: randomUUID(),
      user_id: userId,
      resume_url: "", // empty or local parse
      resume_text: resumeText,
      created_at: new Date().toISOString()
    };
    
    await db.saveResume(newResume);

    // 3. Return the analysis and the resume details
    return {
      resumeId: newResume.id,
      analysis: parsedAnalysis
    };
  }
});
