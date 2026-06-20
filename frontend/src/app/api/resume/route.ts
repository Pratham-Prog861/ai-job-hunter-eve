import { NextResponse } from "next/server";
import { db } from "@/agent/shared/utils/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || "00000000-0000-0000-0000-000000000000";
    const resumes = await db.getResumes(userId);
    return NextResponse.json(resumes);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch resumes" }, { status: 500 });
  }
}
