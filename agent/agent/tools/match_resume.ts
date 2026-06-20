import { defineTool } from "eve/tools";
import { z } from "zod";
import { db } from "../../shared/utils/db.js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { randomUUID } from "crypto";

export default defineTool({
  description: "Compare a resume with a specific job description to calculate a match score and extract matching/missing skills and suggestions.",
  inputSchema: z.object({
    resumeId: z.string().optional().describe("The ID of the saved resume"),
    resumeText: z.string().optional().describe("Raw text of the resume (if not saved)"),
    jobId: z.string().optional().describe("The ID of the job in the database"),
    jobDescription: z.string().optional().describe("Raw text of the job description (if not in DB)")
  }),
  async execute({ resumeId, resumeText, jobId, jobDescription }) {
    let rText = resumeText || "";
    let jText = jobDescription || "";

    // 1. Fetch resume text if resumeId is provided
    if (resumeId) {
      const resumes = await db.getResumes("00000000-0000-0000-0000-000000000000");
      const resume = resumes.find((r: any) => r.id === resumeId);
      if (resume) {
        rText = resume.resume_text;
      }
    }

    // 2. Fetch job description if jobId is provided
    if (jobId) {
      const job = await db.getJobById(jobId);
      if (job) {
        jText = job.description;
      }
    }

    if (!rText) {
      throw new Error("Resume content is missing. Provide either resumeId or resumeText.");
    }
    if (!jText) {
      throw new Error("Job description content is missing. Provide either jobId or jobDescription.");
    }

    // 3. Match resume with job using Gemini
    const prompt = `You are a professional hiring manager. Compare this Candidate's Resume with the Job Description.

Candidate Resume:
"""
${rText}
"""

Job Description:
"""
${jText}
"""

Evaluate and return:
1. A numerical fit score (0-100)
2. Matching skills found in both
3. Missing skills or keywords found in the job description but not in the resume
4. Practical suggestions on how the candidate can tweak their resume to better align with the job

Return ONLY a structured JSON response matching this schema:
{
  "score": 84,
  "matchingSkills": ["React", "TypeScript"],
  "missingSkills": ["Redux", "CI/CD"],
  "suggestions": ["Add React Query examples in the TechNova project", "Rephrase summary to highlight SaaS experience"]
}
Do not include any extra text or explanation outside the JSON.`;

    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: prompt,
      temperature: 0.1,
    });

    const parsedReport = JSON.parse(text.trim().match(/\{.*\}/s)?.[0] || "{}");

    // 4. Save to database if we have database records for resume and job
    if (resumeId && jobId) {
      const reportId = randomUUID();
      const newReport = {
        id: reportId,
        resume_id: resumeId,
        job_id: jobId,
        match_score: parsedReport.score || 0,
        analysis: {
          matchingSkills: parsedReport.matchingSkills || [],
          missingSkills: parsedReport.missingSkills || [],
          strengths: [],
          weaknesses: [],
          atsIssues: [],
          suggestions: parsedReport.suggestions || []
        },
        created_at: new Date().toISOString()
      };
      await db.saveAIReport(newReport);
    }

    return parsedReport;
  }
});
