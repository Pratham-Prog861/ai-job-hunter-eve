"use client";

import Link from "next/link";
import { ArrowRight, Briefcase, FileText, LayoutDashboard, Sparkles, UserCheck, GraduationCap, CheckCircle2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";

export default function Home() {
  const [matchScore, setMatchScore] = useState(48);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [appliedFixes, setAppliedFixes] = useState<string[]>([]);

  useEffect(() => {
    if (isOptimizing) {
      const interval = setInterval(() => {
        setMatchScore((prev) => {
          if (prev >= 94) {
            setIsOptimizing(false);
            clearInterval(interval);
            return 94;
          }
          return prev + 2;
        });
      }, 80);
      return () => clearInterval(interval);
    }
  }, [isOptimizing]);

  const runMockOptimization = () => {
    setIsOptimizing(true);
    setMatchScore(48);
    setAppliedFixes([]);
    
    setTimeout(() => setAppliedFixes(prev => [...prev, "Keyword gaps resolved (React Query, Zod)"]), 400);
    setTimeout(() => setAppliedFixes(prev => [...prev, "ATS structural layout fixed"]), 1000);
    setTimeout(() => setAppliedFixes(prev => [...prev, "Impact verbs injected into project bullets"]), 1600);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0c10] text-[#c5c6c7] font-sans antialiased selection:bg-primary selection:text-primary-foreground">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-[#0b0c10]/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-white">
            <GraduationCap className="size-6 text-emerald-400" />
            <span>JobHunter <span className="text-emerald-400 font-light">AI</span></span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" className="text-zinc-400 hover:text-white hover:bg-zinc-900">
                Go to App
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden py-24 md:py-32">
          {/* Subtle glowing gradients */}
          <div className="absolute top-[-10%] left-[-10%] -z-10 size-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] -z-10 size-[500px] rounded-full bg-blue-500/10 blur-[120px]" />

          <div className="container mx-auto px-6 grid md:grid-cols-12 gap-12 items-center">
            {/* Thesis Statement & CTA */}
            <div className="md:col-span-7 flex flex-col gap-6 text-left">
              <Badge className="w-fit border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15 py-1 px-3">
                <Sparkles className="size-3.5 mr-1 animate-spin" />
                Durable Agentic Job Search Assistant
              </Badge>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                Stop sending resumes. <br/>
                Start <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">matching</span> careers.
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-zinc-400">
                JobHunter AI parses resumes, predicts interview probabilities, compiles week-by-week roadmaps, and builds One-Click Apply Kits tailored directly by Gemini 2.5 Flash.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mt-2">
                <Link href="/resume">
                  <Button size="lg" className="h-12 px-8 bg-emerald-500 text-black font-semibold hover:bg-emerald-400 w-full sm:w-auto">
                    Upload Resume
                    <ArrowRight className="size-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button size="lg" variant="outline" className="h-12 px-8 border-zinc-700 hover:bg-zinc-900 text-white w-full sm:w-auto">
                    View Demo Dashboard
                  </Button>
                </Link>
              </div>
            </div>

            {/* Signature Interactive Preview Widget */}
            <div className="md:col-span-5">
              <Card className="border-zinc-800 bg-zinc-950/80 shadow-2xl backdrop-blur-sm text-zinc-300 overflow-hidden">
                <div className="border-b border-zinc-800 bg-zinc-900/50 px-6 py-4 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Live AI Optimizer</span>
                  <Badge variant="outline" className="border-zinc-800 text-emerald-400 font-mono">
                    gemini-2.5-flash
                  </Badge>
                </div>
                <CardContent className="p-6 flex flex-col gap-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-white text-lg">Senior React Developer</h3>
                      <p className="text-xs text-zinc-500">TechNova Solutions • Hybrid</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-mono font-extrabold text-white">
                        {matchScore}%
                      </div>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Match Score</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-red-500 via-yellow-500 to-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${matchScore}%` }}
                    />
                  </div>

                  {/* Optimization Logs */}
                  <div className="min-h-[100px] border border-zinc-800/80 bg-zinc-950 rounded-lg p-4 flex flex-col gap-2 font-mono text-xs text-zinc-400">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">// Analyzing resume structure...</span>
                      {matchScore > 48 && <span className="text-emerald-500 font-bold">Done</span>}
                    </div>
                    
                    {appliedFixes.map((fix, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-zinc-300 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{fix}</span>
                      </div>
                    ))}

                    {isOptimizing && (
                      <div className="flex items-center gap-2 text-emerald-400 font-bold animate-pulse mt-1">
                        <Sparkles className="size-3.5 animate-spin" />
                        <span>Optimizing ATS Score...</span>
                      </div>
                    )}
                  </div>

                  <Button 
                    onClick={runMockOptimization} 
                    disabled={isOptimizing}
                    className="w-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-white font-semibold h-11"
                  >
                    {matchScore === 94 ? "Run Optimization Again" : "Simulate AI Improvement"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="border-t border-zinc-800/80 py-20 bg-zinc-950/40">
          <div className="container mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-4 mb-16">
              <h2 className="text-3xl font-extrabold text-white tracking-tight">
                Designed to make you stand out
              </h2>
              <p className="text-zinc-400 text-base">
                An suite of tools built on top of durable agent executors to assist every step of the job hunting cycle.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: "Resume Analyzer",
                  description: "Full ATS score evaluation, keyword discovery, formatting reviews, and direct suggested improvements.",
                  icon: FileText,
                  link: "/resume"
                },
                {
                  title: "Fit Predictor",
                  description: "Calculates precise match scores and compiles hiring probability metrics based on structural gaps.",
                  icon: Briefcase,
                  link: "/jobs"
                },
                {
                  title: "AI Roadmaps",
                  description: "Get week-by-week technical roadmaps designed specifically to close missing skills for your dream roles.",
                  icon: GraduationCap,
                  link: "/career-coach"
                },
                {
                  title: "Application Board",
                  description: "Track application stages durably, from initial apply through technical interview stages to final offers.",
                  icon: UserCheck,
                  link: "/applications"
                }
              ].map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <Card key={idx} className="border-zinc-800 bg-zinc-900/30 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900/50 transition-all duration-300">
                    <CardContent className="p-6 flex flex-col gap-4">
                      <div className="size-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <Icon className="size-5 text-emerald-400" />
                      </div>
                      <h3 className="font-bold text-white text-lg">{feature.title}</h3>
                      <p className="text-sm text-zinc-400 leading-relaxed">{feature.description}</p>
                      <Link href={feature.link} className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 mt-auto pt-2">
                        <span>Launch Tool</span>
                        <ChevronRight className="size-3" />
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 bg-[#0b0c10] py-8 text-center text-xs text-zinc-600">
        <p>© 2026 JobHunter AI. Powered by Eve Agentic Framework and Gemini 2.5 Flash.</p>
      </footer>
    </div>
  );
}
