import { defineTool } from "eve/tools";
import { z } from "zod";
import { db } from "../../shared/utils/db.js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export default defineTool({
  description: "Generate a concise, professional application email to send to recruiters or hiring managers.",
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

    const prompt = `You are an expert career consultant.
Write a short, engaging, and professional application email (cold outreach or response to a posting).

Target Job Details:
Role: ${role}
Company: ${company}

Candidate Resume:
"""
${rText}
"""

Requirements:
- Keep it under 150 words.
- Professional, engaging, and direct.
- Must include:
  1. A clear subject line.
  2. Friendly greeting.
  3. Expression of interest in the specific role and company.
  4. Brief highlight of 1-2 core achievements/skills matching the role.
  5. Mention of the attached resume.
  6. Call to action (requesting a quick chat).
  7. Professional closing.
- Do not include any extra text besides the email content (subject and body).`;

    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: prompt,
      temperature: 0.7,
    });

    return {
      emailContent: text.trim()
    };
  }
});
