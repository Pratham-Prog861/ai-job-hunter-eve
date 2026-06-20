"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Upload, Sparkles, CheckCircle2, AlertTriangle, HelpCircle } from "lucide-react";
import { toast } from "sonner";

interface Resume {
  id: string;
  resume_text: string;
  analysis?: {
    strengths: string[];
    weaknesses: string[];
    missingSkills: string[];
    atsIssues: string[];
    suggestions: any[];
  };
  created_at: string;
}

function SuggestionsList({ suggestions }: { suggestions: any[] }) {
  if (!suggestions || suggestions.length === 0) {
    return <div className="text-zinc-500 text-xs">No suggestions returned.</div>;
  }

  // Check if they are structured objects
  const isStructured = typeof suggestions[0] === 'object' && suggestions[0] !== null;

  if (!isStructured) {
    return (
      <ol className="list-decimal pl-5 text-zinc-400 text-xs flex flex-col gap-3 leading-relaxed">
        {suggestions.map((suggestion, i) => (
          <li key={i} className="pl-1">
            <span className="text-white font-medium">{suggestion}</span>
          </li>
        ))}
      </ol>
    );
  }

  // Group by section
  const groups: { [key: string]: any[] } = {};
  suggestions.forEach((s) => {
    const sec = s.section || "General";
    if (!groups[sec]) groups[sec] = [];
    groups[sec].push(s);
  });

  return (
    <div className="flex flex-col gap-6">
      {Object.entries(groups).map(([section, items]) => (
        <div key={section} className="border border-zinc-800/80 bg-zinc-950/20 rounded-lg p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-800/60">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase">{section}</h3>
            <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] uppercase font-bold py-0.5 px-2">
              {items.length} {items.length === 1 ? 'Action' : 'Actions'}
            </Badge>
          </div>

          <div className="flex flex-col gap-4">
            {items.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-2 text-xs border-b border-zinc-800/30 last:border-b-0 pb-3 last:pb-0">
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-800 text-[10px] text-zinc-300 font-bold flex items-center justify-center border border-zinc-700/60 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div>
                      <span className="text-red-400 font-semibold">Issue: </span>
                      <span className="text-zinc-400">{item.issue}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-semibold">Action: </span>
                      <span className="text-white font-medium">{item.action}</span>
                    </div>
                    {item.example && (
                      <div className="mt-2 bg-zinc-950/60 border border-zinc-800/80 rounded p-2.5 font-mono text-[11px] text-zinc-300 relative group select-all">
                        <div className="text-[9px] uppercase tracking-wider text-zinc-500 font-bold font-sans mb-1">Suggested wording to copy:</div>
                        {item.example}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ResumePage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch Resumes
  const { data: resumes, isLoading } = useQuery<Resume[]>({
    queryKey: ["resumes"],
    queryFn: () => fetch("/api/resume").then((res) => res.json()),
  });

  const activeResume = resumes?.[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to upload resume");
      }

      toast.success("Resume uploaded and analyzed successfully!");
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      setFile(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to upload resume");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto py-8 px-6 flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Resume Center</h1>
          <p className="text-zinc-500 text-sm mt-1">Upload and analyze your resume against industry-standard ATS parameters.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Upload panel */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <Card className="border-zinc-800 bg-zinc-900/30 text-zinc-300">
              <CardHeader>
                <CardTitle className="text-white text-lg">Upload Resume</CardTitle>
                <CardDescription className="text-zinc-500">Supports PDF or plain TXT formats.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpload} className="flex flex-col gap-4">
                  <div className="border border-dashed border-zinc-800 hover:border-zinc-700 bg-zinc-950/40 rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors relative">
                    <input 
                      type="file" 
                      accept=".pdf,.txt" 
                      onChange={handleFileChange} 
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Upload className="size-8 text-zinc-500 mb-3" />
                    {file ? (
                      <div>
                        <p className="font-semibold text-white text-sm truncate max-w-[200px]">{file.name}</p>
                        <p className="text-xs text-zinc-500 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-semibold text-zinc-400 text-xs">Drag and drop file here</p>
                        <p className="text-[10px] text-zinc-600 mt-1">PDF or TXT up to 4MB</p>
                      </div>
                    )}
                  </div>
                  <Button 
                    type="submit" 
                    disabled={!file || isUploading}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold h-11"
                  >
                    {isUploading ? (
                      <>
                        <Sparkles className="size-4 mr-2 animate-spin" />
                        Analyzing via Gemini...
                      </>
                    ) : (
                      "Upload and Analyze"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Analysis feedback panel */}
          <div className="lg:col-span-8">
            {isLoading ? (
              <div className="flex flex-col gap-4">
                <Skeleton className="h-44 bg-zinc-900 border-zinc-800" />
                <Skeleton className="h-44 bg-zinc-900 border-zinc-800" />
              </div>
            ) : !activeResume ? (
              <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-800 rounded-lg p-6 bg-zinc-950/20 h-full">
                <FileText className="size-12 text-zinc-700 mb-3" />
                <p className="font-semibold text-zinc-400">No active resume analyzed yet</p>
                <p className="text-xs text-zinc-600 mt-1 max-w-sm">Upload your resume to perform a comprehensive ATS score review and discover missing tech stack keywords.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">ATS Analysis & Feedback</h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Analyzed on {new Date(activeResume.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <Card className="border-zinc-800 bg-zinc-900/10 text-zinc-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-emerald-400 text-sm flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="size-4" />
                        Key Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc pl-5 text-zinc-400 text-xs flex flex-col gap-2 leading-relaxed">
                        {activeResume.analysis?.strengths?.map((strength, i) => (
                          <li key={i}>{strength}</li>
                        )) || <li>No strengths returned.</li>}
                      </ul>
                    </CardContent>
                  </Card>

                  {/* Weaknesses */}
                  <Card className="border-zinc-800 bg-zinc-900/10 text-zinc-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-red-400 text-sm flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="size-4" />
                        Areas for Improvement
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc pl-5 text-zinc-400 text-xs flex flex-col gap-2 leading-relaxed">
                        {activeResume.analysis?.weaknesses?.map((weakness, i) => (
                          <li key={i}>{weakness}</li>
                        )) || <li>No weaknesses/areas returned.</li>}
                      </ul>
                    </CardContent>
                  </Card>

                  {/* Missing Skills */}
                  <Card className="border-zinc-800 bg-zinc-900/10 text-zinc-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-yellow-500 text-sm flex items-center gap-1.5 font-bold">
                        <HelpCircle className="size-4" />
                        Missing Tech Keywords
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {activeResume.analysis?.missingSkills?.map((skill, i) => (
                        <Badge key={i} variant="secondary" className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-xs">
                          {skill}
                        </Badge>
                      )) || <span>No missing skills keywords identified.</span>}
                    </CardContent>
                  </Card>

                  {/* ATS Formatting Warnings */}
                  <Card className="border-zinc-800 bg-zinc-900/10 text-zinc-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-zinc-300 text-sm flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="size-4 text-orange-400" />
                        ATS Formatting Warns
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc pl-5 text-zinc-400 text-xs flex flex-col gap-2 leading-relaxed">
                        {activeResume.analysis?.atsIssues?.map((issue, i) => (
                          <li key={i}>{issue}</li>
                        )) || <li>No ATS layout formatting issues found!</li>}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                {/* Suggestions Card */}
                <Card className="border-zinc-800 bg-zinc-900/20 text-zinc-300">
                  <CardHeader>
                    <CardTitle className="text-white text-base font-bold flex items-center gap-2">
                      <Sparkles className="size-4 text-emerald-400 animate-pulse" />
                      Step-by-Step Suggested Corrections
                    </CardTitle>
                    <CardDescription className="text-zinc-500 text-xs">Actionable, section-by-section changes to optimize your resume for ATS parsers.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <SuggestionsList suggestions={activeResume.analysis?.suggestions || []} />
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
