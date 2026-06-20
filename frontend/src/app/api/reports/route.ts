import { NextResponse } from "next/server";
import { db } from "@/agent/shared/utils/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const resumeId = searchParams.get("resumeId");
    const jobId = searchParams.get("jobId");

    if (resumeId && jobId) {
      const report = await db.getAIReportForJob(resumeId, jobId);
      return NextResponse.json(report);
    }

    const reports = await db.getAIReports();
    return NextResponse.json(reports);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch AI reports" }, { status: 500 });
  }
}
