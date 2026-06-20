import { defineTool } from "eve/tools";
import { z } from "zod";
import { db } from "../../shared/utils/db.js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export default defineTool({
  description: "Act as a senior software recruiter to evaluate interview readiness, identify skill gaps, generate a personalized weekly learning roadmap, and calculate hiring probability.",
  inputSchema: z.object({
    resumeId: z.string().optional().describe("ID of the saved resume"),
    resumeText: z.string().optional().describe("Raw text of the resume (if not saved)"),
    jobId: z.string().optional().describe("ID of the job opening"),
    jobDescription: z.string().optional().describe("Raw text of the job description (if not in DB)")
  }),
  async execute({ resumeId, resumeText, jobId, jobDescription }) {
    let rText = resumeText || "";
    let jText = jobDescription || "";

    if (resumeId) {
      const resumes = await db.getResumes("00000000-0000-0000-0000-000000000000");
      const resume = resumes.find((r: any) => r.id === resumeId);
      if (resume) {
        rText = resume.resume_text;
      }
    }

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
      throw new Error("Job description is missing. Provide either jobId or jobDescription.");
    }

    const prompt = `You are a Senior Software Engineering Recruiter and Career Coach.
Review the candidate's resume against the job description.

Candidate Resume:
"""
${rText}
"""

Job Description:
"""
${jText}
"""

Provide an expert coaching report:
1. Interview Readiness: A candid assessment of how prepared they are to interview for this specific job, highlighting what they will excel at and where they might trip up.
2. Missing Skills: Core technologies, architectures, or concepts they need to learn.
3. A 4-week personalized Learning Roadmap to close the gaps. For each week, provide a topic and action-oriented details.
4. Hiring Probability: An estimate of their probability of landing the job (e.g. "Low (20-40%)", "Medium (50-70%)", "High (80%+)") with a brief justification.

Return ONLY a structured JSON response matching this schema:
{
  "interviewReadiness": "string",
  "missingSkills": ["string"],
  "learningRoadmap": [
    {
      "week": "Week 1",
      "topic": "TypeScript Mastery & Core Principles",
      "details": "Focus on studying advanced utility types, generics, and strict null checks. Build a small custom CLI to practice."
    }
  ],
  "hiringProbability": "Medium (65%) - Strong React credentials but lacking backend exposure."
}
Do not include any extra text or explanation outside the JSON.`;

    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: prompt,
      temperature: 0.3,
    });

    const parsedCoaching = JSON.parse(text.trim().match(/\{.*\}/s)?.[0] || "{}");
    return parsedCoaching;
  }
});
