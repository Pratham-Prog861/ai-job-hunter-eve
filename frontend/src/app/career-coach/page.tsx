"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEveAgent } from "eve/react";
import { GraduationCap, Send, Sparkles, AlertCircle, RefreshCw, Award, BookOpen, Target } from "lucide-react";

export default function CareerCoachPage() {
  const agent = useEveAgent();
  const [inputValue, setInputValue] = useState("");

  const isBusy = agent.status === "submitted" || agent.status === "streaming";

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text) return;

    void agent.send({ message: text });
    setInputValue("");
  };

  const handleReset = () => {
    agent.reset();
  };

  // Sample static/fallback coaching report details to populate the coaching side cards
  const mockCoaching = {
    readiness: "Ready for React and TypeScript core roles. Need to polish system design (caching, latency) and state managers (Zod/Zustand validation).",
    probability: "Medium-High (78%)",
    roadmap: [
      { week: "Week 1", topic: "Next.js 15 & React Server Components", details: "Learn server action boundaries, caching revalidation tags, and streaming suspense patterns." },
      { week: "Week 2", topic: "TanStack Query & State Synchronization", details: "Implement pagination, infinite query scrolling, and optimistic mutation states." },
      { week: "Week 3", topic: "System Design for Web Scale", details: "Study CDN edge routing, Redis integration layers, and rate limiting middlewares." },
      { week: "Week 4", topic: "Mock Interviews & ATS Optimization", details: "Perform mock coding interview loops and tailor resume keyword frequencies." },
    ]
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto py-8 px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-hidden max-h-[calc(100vh-4rem)]">
        {/* Chat Interface Column */}
        <div className="lg:col-span-7 flex flex-col bg-zinc-950/40 border border-zinc-850 rounded-xl overflow-hidden h-[calc(100vh-10rem)]">
          {/* Header */}
          <div className="bg-zinc-900/40 border-b border-zinc-850 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="size-5 text-emerald-400" />
              <div>
                <h3 className="font-bold text-white text-sm">Recruiter AI Coach</h3>
                <p className="text-[10px] text-zinc-500">Ask for interview prep, roadmap guides, and salary reviews.</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleReset}
              className="border-zinc-850 hover:bg-zinc-900 text-zinc-400 hover:text-white text-xs h-8 px-3"
            >
              <RefreshCw className="size-3 mr-1.5" />
              Reset Chat
            </Button>
          </div>

          {/* Messages Log */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
            {agent.data.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-20 gap-3 max-w-sm mx-auto h-full">
                <GraduationCap className="size-10 text-zinc-700" />
                <h4 className="font-bold text-zinc-400 text-sm">Welcome to your AI Career portal</h4>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Start talking to the recruiter agent. You can ask:
                  <br/>
                  <span className="text-zinc-400 font-mono">"What skills am I missing for a Next.js Developer role?"</span>
                  <br/>
                  or <span className="text-zinc-400 font-mono">"Give me a 4-week roadmap to learn React Testing Library."</span>
                </p>
              </div>
            ) : (
              agent.data.messages.map((message) => {
                const isUser = message.role === "user";
                return (
                  <div
                    key={message.id}
                    className={`flex flex-col max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed ${
                      isUser
                        ? "self-end bg-emerald-500 text-black font-semibold rounded-br-none"
                        : "self-start bg-zinc-900/70 border border-zinc-850 text-zinc-300 rounded-bl-none"
                    }`}
                  >
                    <div className={`text-[10px] uppercase font-mono tracking-wider mb-1 ${isUser ? "text-emerald-950" : "text-zinc-500"}`}>
                      {isUser ? "You" : "Career Coach"}
                    </div>
                    {message.parts.map((part, index) => {
                      if (part.type === "text") {
                        return <p key={index} className="whitespace-pre-wrap">{part.text}</p>;
                      }
                      if (part.type === "reasoning") {
                        return (
                          <div key={index} className="mt-2 border-l-2 border-zinc-800 pl-2 text-[10px] text-zinc-500 italic">
                            Thinking: {part.text}
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                );
              })
            )}

            {isBusy && (
              <div className="self-start bg-zinc-900/40 border border-zinc-850/60 rounded-xl rounded-bl-none px-4 py-3 text-xs flex items-center gap-2 text-zinc-500 animate-pulse">
                <Sparkles className="size-3.5 animate-spin text-emerald-400" />
                <span>Coach is writing...</span>
              </div>
            )}
          </div>

          {/* Form Composer */}
          <form onSubmit={handleSend} className="p-4 border-t border-zinc-850 bg-zinc-950/80 flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isBusy}
              placeholder="Ask the recruiter coach..."
              className="flex-1 border-zinc-800 bg-zinc-900/30 text-white placeholder-zinc-600 text-xs focus-visible:ring-emerald-500"
            />
            <Button
              type="submit"
              disabled={isBusy || !inputValue.trim()}
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-4"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>

        {/* Side Guidance Column */}
        <div className="lg:col-span-5 flex flex-col gap-6 h-[calc(100vh-10rem)] overflow-y-auto">
          <Tabs defaultValue="roadmap" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-zinc-900 border border-zinc-800">
              <TabsTrigger value="roadmap" className="text-xs">Roadmap</TabsTrigger>
              <TabsTrigger value="readiness" className="text-xs">Interview Prep</TabsTrigger>
              <TabsTrigger value="probability" className="text-xs">Hiring Analysis</TabsTrigger>
            </TabsList>

            {/* Roadmap Tab */}
            <TabsContent value="roadmap" className="mt-4 flex flex-col gap-4">
              <Card className="border-zinc-800 bg-zinc-900/10 text-zinc-300">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white text-sm flex items-center gap-1.5 font-bold">
                    <BookOpen className="size-4 text-emerald-400" />
                    AI-Generated Roadmap
                  </CardTitle>
                  <CardDescription className="text-zinc-500 text-[10px]">
                    4-week personalized technical learning track.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  {mockCoaching.roadmap.map((week, idx) => (
                    <div key={idx} className="relative pl-6 border-l border-zinc-800 last:border-0 pb-1">
                      <div className="absolute left-[-4.5px] top-1.5 size-2.5 rounded-full bg-emerald-400" />
                      <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase">{week.week}</span>
                      <h4 className="font-bold text-white text-xs mt-0.5">{week.topic}</h4>
                      <p className="text-[11px] text-zinc-500 leading-relaxed mt-1">{week.details}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Prep Tab */}
            <TabsContent value="readiness" className="mt-4 flex flex-col gap-4">
              <Card className="border-zinc-800 bg-zinc-900/10 text-zinc-300">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white text-sm flex items-center gap-1.5 font-bold">
                    <Target className="size-4 text-yellow-400" />
                    Interview Readiness
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex gap-2.5 items-start text-xs border border-zinc-850 bg-zinc-950/40 p-3 rounded-lg text-zinc-400 leading-relaxed">
                    <AlertCircle className="size-4 text-yellow-500 shrink-0 mt-0.5" />
                    <span>{mockCoaching.readiness}</span>
                  </div>

                  <div className="flex flex-col gap-2 mt-2">
                    <h5 className="font-bold text-white text-xs">High-Yield Prep Checklist:</h5>
                    <ul className="list-disc pl-5 text-[11px] text-zinc-500 flex flex-col gap-1">
                      <li>Prepare 2 project summaries using the STAR method.</li>
                      <li>Review state management comparisons (Redux vs Zustand).</li>
                      <li>Practice explaining Server Actions lifecycle mechanisms.</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Probability Tab */}
            <TabsContent value="probability" className="mt-4 flex flex-col gap-4">
              <Card className="border-zinc-800 bg-zinc-900/10 text-zinc-300">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white text-sm flex items-center gap-1.5 font-bold">
                    <Award className="size-4 text-blue-400" />
                    Hiring Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-6 text-center gap-4">
                  <div className="size-24 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 flex items-center justify-center font-mono font-black text-xl text-white">
                    78%
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-300 text-sm">Hiring Probability: {mockCoaching.probability}</h4>
                    <p className="text-[11px] text-zinc-500 leading-relaxed max-w-xs mt-1">
                      Strong technical alignment with React and UI development, but scoring could improve with cloud deployment integrations.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
