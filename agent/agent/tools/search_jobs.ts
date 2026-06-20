import { defineTool } from "eve/tools";
import { z } from "zod";
import { db } from "../../shared/utils/db.js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export default defineTool({
  description: "Search for job openings in the database matching a role, location, and experience level.",
  inputSchema: z.object({
    role: z.string().describe("The job title or role, e.g., 'React Developer'"),
    location: z.string().optional().describe("The location, e.g., 'San Francisco' or 'Remote'"),
    experience: z.string().optional().describe("The experience level, e.g., 'Junior', 'Senior', '3 years'")
  }),
  async execute({ role, location, experience }) {
    const allJobs = await db.getJobs();
    
    if (allJobs.length === 0) {
      return [];
    }

    try {
      // Use Gemini to semantically filter and rank the jobs
      const prompt = `You are a job matching assistant.
Given a list of available jobs, filter and rank the top matching jobs (maximum 10) for:
Role: ${role}
Location: ${location || "Any"}
Experience: ${experience || "Any"}

Here is the list of jobs:
${JSON.stringify(allJobs, null, 2)}

Return ONLY a JSON array containing the IDs of the matching jobs, ordered by relevance. If no jobs match at all, return an empty array [].
Example output format: ["00000000-0000-0000-0000-000000000001", "00000000-0000-0000-0000-000000000002"]`;

      const { text } = await generateText({
        model: google("gemini-2.5-flash"),
        prompt: prompt,
        temperature: 0.1,
      });

      // Parse output
      const matchedIds = JSON.parse(text.trim().match(/\[.*\]/s)?.[0] || "[]");
      const matchedJobs = allJobs
        .filter((job: any) => matchedIds.includes(job.id))
        .map((job: any) => ({
          id: job.id,
          title: job.title,
          company: job.company,
          location: job.location,
          salary: job.salary,
          summary: job.description.slice(0, 150) + "...",
          job_url: job.job_url
        }));

      return matchedJobs.slice(0, 10);
    } catch (error) {
      console.error("Semantic search failed, falling back to basic filter:", error);
      
      // Fallback: simple text match
      const roleLower = role.toLowerCase();
      const locLower = (location || "").toLowerCase();
      
      return allJobs
        .filter((job: any) => {
          const matchRole = job.title.toLowerCase().includes(roleLower) || job.description.toLowerCase().includes(roleLower);
          const matchLoc = !location || job.location.toLowerCase().includes(locLower);
          return matchRole && matchLoc;
        })
        .map((job: any) => ({
          id: job.id,
          title: job.title,
          company: job.company,
          location: job.location,
          salary: job.salary,
          summary: job.description.slice(0, 150) + "...",
          job_url: job.job_url
        }))
        .slice(0, 10);
    }
  }
});
