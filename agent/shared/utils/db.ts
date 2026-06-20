import { User, Resume, Job, Application, AIReport } from "../types/index.js";
import { createClient } from "@supabase/supabase-js";

// Database file path for fallback
const FALLBACK_DB_PATH = "c:\\Users\\Pratham\\Desktop\\Development\\ai-job-hunter-eve\\db-fallback.json";

// Default seed jobs for the fallback database
const SEED_JOBS: Job[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    title: "Frontend Engineer (React & TypeScript)",
    company: "TechNova Solutions",
    location: "San Francisco, CA (Hybrid)",
    salary: "$120,000 - $150,000",
    job_url: "https://technova.io/careers/frontend-engineer",
    description: "We are looking for a Senior Frontend Engineer with strong React, TypeScript, and Tailwind CSS skills. You will lead the development of our dashboard and UI library.",
    created_at: new Date().toISOString()
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    title: "Fullstack Developer (Next.js & Node.js)",
    company: "SaaSify Inc.",
    location: "Remote (US/Canada)",
    salary: "$110,000 - $140,000",
    job_url: "https://saasify.inc/jobs/fullstack-dev",
    description: "Join our fast-growing SaaS startup. Experience with Next.js App Router, Tailwind CSS, PostgreSQL, and Node.js backend services is required.",
    created_at: new Date().toISOString()
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
    title: "Backend Engineer (Node.js & Postgres)",
    company: "DataStream Group",
    location: "New York, NY",
    salary: "$130,000 - $160,000",
    job_url: "https://datastream.group/careers/backend-eng",
    description: "Build robust and scalable backend services. Experience with TypeScript, Express, PostgreSQL, Redis, and message brokers is key.",
    created_at: new Date().toISOString()
  },
  {
    id: "00000000-0000-0000-0000-000000000004",
    title: "Software Engineer (Generative AI / LLMs)",
    company: "Aether AI",
    location: "San Francisco, CA",
    salary: "$150,000 - $190,000",
    job_url: "https://aetherai.com/jobs/ai-software-engineer",
    description: "Design and implement workflows using Gemini, Claude, and OpenAI APIs. Experience with agentic frameworks and prompt engineering is highly valued.",
    created_at: new Date().toISOString()
  },
  {
    id: "00000000-0000-0000-0000-000000000005",
    title: "Junior Frontend Developer",
    company: "WebCraft Agency",
    location: "Austin, TX (On-site)",
    salary: "$75,000 - $90,000",
    job_url: "https://webcraft.agency/careers/jr-frontend",
    description: "Kickstart your frontend career! Build beautiful client websites using HTML, CSS, JavaScript, and React. Excellent mentoring provided.",
    created_at: new Date().toISOString()
  }
];

const SEED_USERS: User[] = [
  {
    id: "00000000-0000-0000-0000-000000000000",
    name: "Demo Candidate",
    email: "demo@candidate.com",
    created_at: new Date().toISOString()
  }
];

// Interface for local database file
interface LocalDB {
  users: User[];
  resumes: Resume[];
  jobs: Job[];
  applications: Application[];
  ai_reports: AIReport[];
}

// Check environment variables
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isWorkspaceConfigured = !!(supabaseUrl && supabaseKey);

// Supabase client instance (or null)
const supabase = isWorkspaceConfigured ? createClient(supabaseUrl!, supabaseKey!) : null;

// Node-only File system helper
function getLocalDB(): LocalDB {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem("ai_job_hunter_db");
    if (data) return JSON.parse(data);
    const initial: LocalDB = { users: SEED_USERS, resumes: [], jobs: SEED_JOBS, applications: [], ai_reports: [] };
    localStorage.setItem("ai_job_hunter_db", JSON.stringify(initial));
    return initial;
  }

  const fs = require("fs");
  try {
    if (fs.existsSync(FALLBACK_DB_PATH)) {
      const data = fs.readFileSync(FALLBACK_DB_PATH, "utf8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading local db file, returning seeded DB", error);
  }

  const initial: LocalDB = {
    users: SEED_USERS,
    resumes: [],
    jobs: SEED_JOBS,
    applications: [],
    ai_reports: []
  };
  saveLocalDB(initial);
  return initial;
}

function saveLocalDB(db: LocalDB) {
  if (typeof window !== "undefined") {
    localStorage.setItem("ai_job_hunter_db", JSON.stringify(db));
    return;
  }

  const fs = require("fs");
  const path = require("path");
  try {
    fs.mkdirSync(path.dirname(FALLBACK_DB_PATH), { recursive: true });
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch (error) {
    console.error("Error saving local db file", error);
  }
}

// Database client exports
let seedDataEnsured = false;
async function ensureSeedDataExists() {
  if (!supabase || seedDataEnsured) return;
  try {
    // 1. Ensure user
    const { data: user } = await supabase.from("users").select("id").eq("id", "00000000-0000-0000-0000-000000000000").maybeSingle();
    if (!user) {
      await supabase.from("users").insert({
        id: "00000000-0000-0000-0000-000000000000",
        name: "Demo Candidate",
        email: "demo@candidate.com"
      });
    }
    
    // 2. Ensure jobs
    const { data: jobs } = await supabase.from("jobs").select("id");
    if (!jobs || jobs.length === 0) {
      await supabase.from("jobs").insert(
        SEED_JOBS.map(j => ({
          id: j.id,
          title: j.title,
          company: j.company,
          location: j.location,
          salary: j.salary,
          job_url: j.job_url,
          description: j.description
        }))
      );
    }
    seedDataEnsured = true;
  } catch (err) {
    console.error("Failed to ensure seed data exists in Supabase:", err);
  }
}

export const db = {
  isSupabase: isWorkspaceConfigured,

  // Users
  async getUsers(): Promise<User[]> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("users").select("*");
      if (error) throw error;
      return data || [];
    }
    return getLocalDB().users;
  },

  async getUserById(id: string): Promise<User | null> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("users").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    }
    return getLocalDB().users.find((u) => u.id === id) || null;
  },

  async saveUser(user: User): Promise<User> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("users").upsert(user).select().single();
      if (error) throw error;
      return data;
    }
    const store = getLocalDB();
    const idx = store.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) store.users[idx] = user;
    else store.users.push(user);
    saveLocalDB(store);
    return user;
  },

  // Resumes
  async getResumes(userId: string = "00000000-0000-0000-0000-000000000000"): Promise<Resume[]> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("resumes").select("*").eq("user_id", userId);
      if (error) throw error;
      return data || [];
    }
    return getLocalDB().resumes.filter((r) => r.user_id === userId);
  },

  async saveResume(resume: Resume): Promise<Resume> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("resumes").upsert(resume).select().single();
      if (error) throw error;
      return data;
    }
    const store = getLocalDB();
    const idx = store.resumes.findIndex((r) => r.id === resume.id);
    if (idx >= 0) store.resumes[idx] = resume;
    else store.resumes.push(resume);
    saveLocalDB(store);
    return resume;
  },

  // Jobs
  async getJobs(): Promise<Job[]> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("jobs").select("*");
      if (error) throw error;
      return data || [];
    }
    return getLocalDB().jobs;
  },

  async getJobById(id: string): Promise<Job | null> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("jobs").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    }
    return getLocalDB().jobs.find((j) => j.id === id) || null;
  },

  async saveJob(job: Job): Promise<Job> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("jobs").upsert(job).select().single();
      if (error) throw error;
      return data;
    }
    const store = getLocalDB();
    const idx = store.jobs.findIndex((j) => j.id === job.id);
    if (idx >= 0) store.jobs[idx] = job;
    else store.jobs.push(job);
    saveLocalDB(store);
    return job;
  },

  // Applications
  async getApplications(userId: string = "00000000-0000-0000-0000-000000000000"): Promise<Application[]> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase
        .from("applications")
        .select("*, job:jobs(*)")
        .eq("user_id", userId);
      if (error) throw error;
      return data || [];
    }
    const store = getLocalDB();
    return store.applications
      .filter((app) => app.user_id === userId)
      .map((app) => ({
        ...app,
        job: store.jobs.find((j) => j.id === app.job_id)
      }));
  },

  async saveApplication(app: Application): Promise<Application> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("applications").upsert({
        id: app.id,
        user_id: app.user_id,
        job_id: app.job_id,
        status: app.status,
        applied_at: app.applied_at
      }).select().single();
      if (error) throw error;
      return data;
    }
    const store = getLocalDB();
    const idx = store.applications.findIndex((a) => a.id === app.id);
    const appToSave = {
      id: app.id,
      user_id: app.user_id,
      job_id: app.job_id,
      status: app.status,
      applied_at: app.applied_at
    };
    if (idx >= 0) store.applications[idx] = appToSave;
    else store.applications.push(appToSave);
    saveLocalDB(store);
    return app;
  },

  // AI Reports
  async getAIReports(): Promise<AIReport[]> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("ai_reports").select("*");
      if (error) throw error;
      return data || [];
    }
    return getLocalDB().ai_reports;
  },

  async getAIReportForJob(resumeId: string, jobId: string): Promise<AIReport | null> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase
        .from("ai_reports")
        .select("*")
        .eq("resume_id", resumeId)
        .eq("job_id", jobId)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    return getLocalDB().ai_reports.find((r) => r.resume_id === resumeId && r.job_id === jobId) || null;
  },

  async saveAIReport(report: AIReport): Promise<AIReport> {
    if (supabase) {
      await ensureSeedDataExists();
      const { data, error } = await supabase.from("ai_reports").upsert(report).select().single();
      if (error) throw error;
      return data;
    }
    const store = getLocalDB();
    const idx = store.ai_reports.findIndex((r) => r.id === report.id);
    if (idx >= 0) store.ai_reports[idx] = report;
    else store.ai_reports.push(report);
    saveLocalDB(store);
    return report;
  }
};
