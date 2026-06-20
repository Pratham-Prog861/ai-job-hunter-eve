import { defineTool } from "eve/tools";
import { z } from "zod";
import { db } from "../../shared/utils/db.js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export default defineTool({
  description: "Generate a professional, customized cover letter for a job application, based on the user's resume.",
  inputSchema: z.object({
    role: z.string().describe("The job title/role applied for"),
    company: z.string().describe("The name of the hiring company"),
    resumeId: z.string().optional().describe("The ID of the saved resume"),
    resumeText: z.string().optional().describe("Raw text of the resume (if not saved)")
  }),
  async execute({ role, company, resumeId, resumeText }) {
    let rText = resumeText || "";

    if (resumeId) {
      const resumes = await db.getResumes("00000000-0000-0000-0000-000000000000");
      const resume = resumes.find((r: any) => r.id === resumeId);
      if (resume) {
        rText = resume.resume_text;
      }
    }

    if (!rText) {
      throw new Error("Resume content is missing. Provide either resumeId or resumeText.");
    }

    const prompt = `You are a professional cover letter writer.
Generate a professional, tailored cover letter based on the candidate's resume and target job details.

Target Job Details:
Role: ${role}
Company: ${company}

Candidate Resume:
"""
${rText}
"""

Requirements:
- Max 300 words.
- Professional, confident, and polite tone.
- Highlight specific, relevant skills and experience from the resume that match the role.
- Include proper greeting and sign-off placeholders.
- Do not include any extra text besides the cover letter content.`;

    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: prompt,
      temperature: 0.7,
    });

    return {
      coverLetter: text.trim()
    };
  }
});
