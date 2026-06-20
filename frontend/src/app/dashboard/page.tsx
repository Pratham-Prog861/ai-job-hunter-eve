"use client";

import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Briefcase, Plus, UserCheck, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Resume {
  id: string;
  resume_text: string;
  analysis?: {
    strengths: string[];
    weaknesses: string[];
    missingSkills: string[];
    atsIssues: string[];
    suggestions: string[];
  };
  created_at: string;
}

interface Application {
  id: string;
  job_id: string;
  status: 'applied' | 'interviewing' | 'offered' | 'rejected';
  applied_at: string;
  job?: {
    id: string;
    title: string;
    company: string;
    location: string;
    salary: string;
    job_url: string;
  };
}

export default function Dashboard() {
  // Fetch Resumes
  const { data: resumes, isLoading: resumesLoading } = useQuery<Resume[]>({
    queryKey: ["resumes"],
    queryFn: () => fetch("/api/resume").then((res) => res.json()),
  });

  // Fetch Applications
  const { data: applications, isLoading: appsLoading } = useQuery<Application[]>({
    queryKey: ["applications"],
    queryFn: () => fetch("/api/applications").then((res) => res.json()),
  });

  const activeResume = resumes?.[0];
  
  // Calculate metrics
  const totalApps = applications?.length || 0;
  const interviewingApps = applications?.filter(a => a.status === 'interviewing').length || 0;
  const offersApps = applications?.filter(a => a.status === 'offered').length || 0;
  
  const statusColors = {
    applied: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    interviewing: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    offered: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  const isLoading = resumesLoading || appsLoading;

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto py-8 px-6 flex flex-col gap-8">
        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Candidate Dashboard</h1>
            <p className="text-zinc-500 text-sm mt-1">Track your progress, view resume health, and prepare for interviews.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/resume">
              <Button className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold">
                <Plus className="size-4 mr-2" />
                Upload Resume
              </Button>
            </Link>
            <Link href="/jobs">
              <Button variant="outline" className="border-zinc-800 text-white hover:bg-zinc-900">
                <Briefcase className="size-4 mr-2" />
                Search Jobs
              </Button>
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-28 bg-zinc-900 border-zinc-800" />
            ))}
          </div>
        ) : (
          /* Metrics Cards */
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="border-zinc-800 bg-zinc-900/30 text-zinc-300">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total Applications</p>
                  <p className="text-3xl font-extrabold text-white mt-1">{totalApps}</p>
                </div>
                <div className="size-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <Briefcase className="size-5 text-emerald-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30 text-zinc-300">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Interviewing</p>
                  <p className="text-3xl font-extrabold text-white mt-1">{interviewingApps}</p>
                </div>
                <div className="size-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <UserCheck className="size-5 text-yellow-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30 text-zinc-300">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Offers Received</p>
                  <p className="text-3xl font-extrabold text-white mt-1">{offersApps}</p>
                </div>
                <div className="size-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <Plus className="size-5 text-emerald-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30 text-zinc-300">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Resume Health</p>
                  <p className="text-3xl font-extrabold text-white mt-1">
                    {activeResume ? "Healthy" : "No Resume"}
                  </p>
                </div>
                <div className="size-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <FileText className="size-5 text-blue-400" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Content Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Applications list */}
          <Card className="lg:col-span-8 border-zinc-800 bg-zinc-900/20 text-zinc-300">
            <CardHeader>
              <CardTitle className="text-white">Recent Tracked Applications</CardTitle>
              <CardDescription className="text-zinc-500">Track and manage your applied positions.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {isLoading ? (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-16 bg-zinc-900 border-zinc-800" />
                  <Skeleton className="h-16 bg-zinc-900 border-zinc-800" />
                </div>
              ) : !applications || applications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-zinc-800 rounded-lg p-6 bg-zinc-950/20">
                  <Briefcase className="size-10 text-zinc-600 mb-3" />
                  <p className="font-semibold text-zinc-400">No applications tracked yet</p>
                  <p className="text-xs text-zinc-600 mt-1 max-w-sm">Use our Jobs Search tool to find matching positions and track them here.</p>
                  <Link href="/jobs" className="mt-4">
                    <Button variant="outline" className="border-zinc-800 hover:bg-zinc-900 text-white text-xs">
                      Find Jobs
                      <ArrowRight className="size-3.5 ml-1.5" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 font-semibold">
                        <th className="pb-3 pl-2">Job Title</th>
                        <th className="pb-3">Company</th>
                        <th className="pb-3">Location</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 pr-2 text-right">Applied Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-850">
                      {applications.map((app) => (
                        <tr key={app.id} className="group hover:bg-zinc-900/40 transition-colors">
                          <td className="py-4 pl-2 font-bold text-white">
                            {app.job?.title || "Unknown Position"}
                          </td>
                          <td className="py-4 text-zinc-300">
                            {app.job?.company || "Unknown Company"}
                          </td>
                          <td className="py-4 text-zinc-400">
                            {app.job?.location || "N/A"}
                          </td>
                          <td className="py-4">
                            <Badge className={cn("capitalize border font-medium", statusColors[app.status])}>
                              {app.status}
                            </Badge>
                          </td>
                          <td className="py-4 pr-2 text-right text-zinc-500 font-mono text-xs">
                            {new Date(app.applied_at).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resume Health & Skill Gaps card */}
          <Card className="lg:col-span-4 border-zinc-800 bg-zinc-900/20 text-zinc-300">
            <CardHeader>
              <CardTitle className="text-white">Resume Insights</CardTitle>
              <CardDescription className="text-zinc-500">Key analysis from your active resume.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              {isLoading ? (
                <div className="flex flex-col gap-4">
                  <Skeleton className="h-6 w-32 bg-zinc-900 border-zinc-800" />
                  <Skeleton className="h-20 bg-zinc-900 border-zinc-800" />
                </div>
              ) : !activeResume ? (
                <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-zinc-800 rounded-lg p-6 bg-zinc-950/20">
                  <FileText className="size-10 text-zinc-600 mb-3" />
                  <p className="font-semibold text-zinc-400">No Resume Uploaded</p>
                  <p className="text-xs text-zinc-600 mt-1">Upload a resume to extract ATS and keyword recommendations.</p>
                  <Link href="/resume" className="mt-4 w-full">
                    <Button className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs">
                      Upload Now
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {/* Strengths */}
                  <div>
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm mb-2">
                      <TrendingUp className="size-4" />
                      <span>Top Strengths</span>
                    </div>
                    <ul className="list-disc pl-5 text-zinc-400 text-xs flex flex-col gap-1.5">
                      {activeResume.analysis?.strengths?.slice(0, 3).map((strength, i) => (
                        <li key={i}>{strength}</li>
                      )) || <li>No strengths populated.</li>}
                    </ul>
                  </div>

                  {/* ATS Warnings */}
                  <div>
                    <div className="flex items-center gap-1.5 text-yellow-500 font-bold text-sm mb-2">
                      <AlertTriangle className="size-4" />
                      <span>ATS Layout Warnings</span>
                    </div>
                    <ul className="list-disc pl-5 text-zinc-400 text-xs flex flex-col gap-1.5">
                      {activeResume.analysis?.atsIssues?.slice(0, 3).map((issue, i) => (
                        <li key={i}>{issue}</li>
                      )) || <li>No ATS layout issues detected!</li>}
                    </ul>
                  </div>

                  <Link href="/resume" className="w-full mt-2">
                    <Button variant="outline" className="w-full border-zinc-800 hover:bg-zinc-900 text-white text-xs">
                      View Detailed Feedback
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
