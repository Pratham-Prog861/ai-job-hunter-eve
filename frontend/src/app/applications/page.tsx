"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, ArrowRight, ArrowLeft, Trash2, Calendar, DollarSign, CheckCircle2, UserX } from "lucide-react";
import { toast } from "sonner";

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

const STAGES: { id: Application['status']; label: string; color: string; icon: any }[] = [
  { id: "applied", label: "Applied", color: "border-blue-500/30 text-blue-400 bg-blue-500/5", icon: Briefcase },
  { id: "interviewing", label: "Interviewing", color: "border-yellow-500/30 text-yellow-400 bg-yellow-500/5", icon: Calendar },
  { id: "offered", label: "Offered", color: "border-emerald-500/30 text-emerald-400 bg-emerald-500/5", icon: CheckCircle2 },
  { id: "rejected", label: "Archived", color: "border-red-500/30 text-red-400 bg-red-500/5", icon: UserX },
];

export default function ApplicationsPage() {
  const queryClient = useQueryClient();

  // Fetch Applications
  const { data: applications, isLoading } = useQuery<Application[]>({
    queryKey: ["applications"],
    queryFn: () => fetch("/api/applications").then((res) => res.json()),
  });

  // Update Application Status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Application['status'] }) => {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Application status updated!");
    },
    onError: () => {
      toast.error("Failed to update application status");
    }
  });

  const moveStage = (app: Application, direction: "forward" | "backward") => {
    const currentIndex = STAGES.findIndex((s) => s.id === app.status);
    let nextIndex = currentIndex + (direction === "forward" ? 1 : -1);

    if (nextIndex >= 0 && nextIndex < STAGES.length) {
      updateStatusMutation.mutate({
        id: app.id,
        status: STAGES[nextIndex].id,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto py-8 px-6 flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Application Tracker</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage and track your interview pipeline stages.</p>
        </div>

        {/* Board Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
          {STAGES.map((stage) => {
            const ColumnIcon = stage.icon;
            const stageApps = applications?.filter((app) => app.status === stage.id) || [];

            return (
              <div key={stage.id} className="flex flex-col gap-4 border border-zinc-850 bg-zinc-900/10 rounded-xl p-4 min-h-[500px]">
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    <ColumnIcon className="size-4 text-zinc-500" />
                    <span className="text-white font-bold text-sm">{stage.label}</span>
                  </div>
                  <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 font-mono text-xs">
                    {isLoading ? "..." : stageApps.length}
                  </Badge>
                </div>

                {/* Column Body */}
                <div className="flex flex-col gap-3">
                  {isLoading ? (
                    <Skeleton className="h-28 bg-zinc-900 border-zinc-850" />
                  ) : stageApps.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-zinc-800/80 rounded-lg p-4 bg-zinc-950/10">
                      <p className="text-xs text-zinc-600 font-medium">No items</p>
                    </div>
                  ) : (
                    stageApps.map((app) => (
                      <Card key={app.id} className="border-zinc-800 bg-zinc-950/80 text-zinc-300 shadow hover:border-zinc-700 transition-colors">
                        <CardContent className="p-4 flex flex-col gap-3">
                          <div>
                            <h4 className="font-bold text-white text-sm line-clamp-1">{app.job?.title || "Unknown Job"}</h4>
                            <p className="text-[11px] text-zinc-500 font-medium mt-0.5">{app.job?.company || "Unknown Company"}</p>
                          </div>

                          <div className="flex flex-col gap-1.5 text-[11px] text-zinc-400">
                            {app.job?.salary && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="size-3 text-zinc-600" />
                                <span>{app.job.salary}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Calendar className="size-3 text-zinc-600" />
                              <span>
                                {new Date(app.applied_at).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </span>
                            </div>
                          </div>

                          {/* Control arrows */}
                          <div className="flex justify-between items-center border-t border-zinc-850 pt-2.5 mt-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={stage.id === "applied"}
                              onClick={() => moveStage(app, "backward")}
                              className="size-7 p-0 hover:bg-zinc-800 hover:text-white"
                            >
                              <ArrowLeft className="size-3.5" />
                            </Button>
                            <span className="text-[10px] text-zinc-600 font-mono">Stage Move</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={stage.id === "rejected"}
                              onClick={() => moveStage(app, "forward")}
                              className="size-7 p-0 hover:bg-zinc-800 hover:text-white"
                            >
                              <ArrowRight className="size-3.5" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
