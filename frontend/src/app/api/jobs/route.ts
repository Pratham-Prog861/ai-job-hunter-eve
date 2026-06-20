import { NextResponse } from "next/server";
import { db } from "@/agent/shared/utils/db";
import { randomUUID } from "crypto";

export async function GET() {
  try {
    const jobs = await db.getJobs();
    return NextResponse.json(jobs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch jobs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, company, location, salary, job_url, description } = body;

    if (!title || !company || !description) {
      return NextResponse.json({ error: "Title, company, and description are required" }, { status: 400 });
    }

    const newJob = {
      id: randomUUID(),
      title,
      company,
      location: location || "",
      salary: salary || "",
      job_url: job_url || "",
      description,
      created_at: new Date().toISOString()
    };

    const savedJob = await db.saveJob(newJob);
    return NextResponse.json(savedJob);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create job" }, { status: 500 });
  }
}
