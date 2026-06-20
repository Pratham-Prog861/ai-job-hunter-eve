import { NextResponse } from "next/server";
import { db } from "@/agent/shared/utils/db";
import { randomUUID } from "crypto";
import { Application } from "@/agent/shared/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || "00000000-0000-0000-0000-000000000000";
    const apps = await db.getApplications(userId);
    return NextResponse.json(apps);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch applications" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { jobId, status, userId = "00000000-0000-0000-0000-000000000000" } = body;

    if (!jobId) {
      return NextResponse.json({ error: "jobId is required" }, { status: 400 });
    }

    // Check if application already exists
    const existing = await db.getApplications(userId);
    const alreadyApplied = existing.find(a => a.job_id === jobId);

    if (alreadyApplied) {
      // Just update state if they want
      alreadyApplied.status = status || alreadyApplied.status;
      const updated = await db.saveApplication(alreadyApplied);
      return NextResponse.json(updated);
    }

    const newApp: Application = {
      id: randomUUID(),
      user_id: userId,
      job_id: jobId,
      status: status || "applied",
      applied_at: new Date().toISOString()
    };

    const savedApp = await db.saveApplication(newApp);
    return NextResponse.json(savedApp);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create application" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status, userId = "00000000-0000-0000-0000-000000000000" } = body;

    if (!id || !status) {
      return NextResponse.json({ error: "id and status are required" }, { status: 400 });
    }

    const apps = await db.getApplications(userId);
    const app = apps.find(a => a.id === id);

    if (!app) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    app.status = status;
    const updated = await db.saveApplication(app);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update application" }, { status: 500 });
  }
}
