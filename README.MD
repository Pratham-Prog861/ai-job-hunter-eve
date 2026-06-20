# 🏹 AI Job Hunter (with Eve Agent Framework)

An AI-powered job search assistant and professional career copilot designed to automate your job hunt. This workspace combines a modern Next.js frontend, a robust database layer (Supabase with local fallback), and a durable, filesystem-first AI agent powered by Vercel's **Eve** framework and Google's **Gemini 2.5 Flash**.

---

## 🏗️ System Architecture

The following diagram illustrates how the frontend app, local database proxy, AI agent, and Gemini models communicate to provide an end-to-end recruiter and career coach experience:

```mermaid
graph TD
    %% Define styles
    classDef frontend fill:#0ea5e9,stroke:#0284c7,stroke-width:2px,color:#fff;
    classDef agent fill:#10b981,stroke:#059669,stroke-width:2px,color:#fff;
    classDef database fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff;
    classDef external fill:#8b5cf6,stroke:#7c3aed,stroke-width:2px,color:#fff;

    %% Nodes
    User(["👤 User (Browser)"]):::frontend
    
    subgraph FrontendApp ["Frontend (Next.js Application)"]
        UI["💻 Dashboard & Route Views - /resume, /jobs, /career-coach"]:::frontend
        Hook["⚡ useEveAgent Hook - Client-Side Chat Stream"]:::frontend
        NextServer["⚙️ Next.js Server - withEve Middleware"]:::frontend
    end
    
    subgraph AgentApp ["AI Agent (Eve Framework)"]
        AgentCore["🤖 JobHunter AI Agent - agent/agent/agent.ts"]:::agent
        Instructions["📜 Recruiter Persona - instructions.md"]:::agent
        Tools["🔧 Agent Tools - match_resume, search_jobs, etc."]:::agent
    end

    subgraph DBApp ["Database & Data Layer"]
        DBUtil["🔌 Database Access Layer - shared/utils/db.ts"]:::database
        SupabaseDB[("⚡ Supabase DB - PostgreSQL")]:::database
        LocalDB[("📁 Fallback DB - db-fallback.json")]:::database
    end

    Gemini[("🧠 Gemini 2.5 Flash - via Vercel AI SDK")]:::external

    %% Connections
    User <-->|"User Interaction"| UI
    UI <-->|"Manage Chat State"| Hook
    Hook <-->|"Messages & Tool Calls"| NextServer
    NextServer <-->|"Auto-compile & Run Agent"| AgentCore
    AgentCore -.->|"Loads Instructions"| Instructions
    AgentCore <-->|"Triggers"| Tools
    Tools <-->|"Generate / Rank / Match"| Gemini
    Tools <-->|"Query & Persist"| DBUtil
    
    DBUtil <-->|"Primary (If Configured)"| SupabaseDB
    DBUtil <-->|"Local Fallback (JSON)"| LocalDB
```

---

## 🛠️ Tech Stack

### 1. Frontend

* **Core Framework**: [Next.js 16 (App Router)](https://nextjs.org/) & [React 19](https://react.dev/)
* **Aesthetic Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/)
* **State & Fetching**: [TanStack Query v5 (React Query)](https://tanstack.com/query)
* **Agent Client**: `@vercel/eve/react` (Provides standard React hooks such as `useEveAgent()` for real-time agent message streaming and state syncing).

### 2. AI Agent

* **Core Agent Framework**: [Vercel Eve Framework](https://github.com/vercel/eve) — A filesystem-first framework for compile-to-run durable AI agents.
* **LLM Engine**: [Google Gemini 2.5 Flash](https://deepmind.google/technologies/gemini/) (configured via `@ai-sdk/google`).
* **Workflow Engine**: [Vercel AI SDK](https://sdk.vercel.ai/docs).

### 3. Database & Storage

* **Production Database**: [Supabase PostgreSQL](https://supabase.com/).
* **Local Fallback Database**: Automatic filesystem-based JSON file (`db-fallback.json`) fallback for smooth out-of-the-box local development without requiring immediate database setup.

---

## 📂 Project Directory Structure

The workspace is organized into separate directories for the frontend, agent, database configurations, and workspace-level agents/skills:

```bash
ai-job-hunter-eve/
├── agent/                         # Eve AI Agent Directory
│   ├── agent/                     # Filesystem agent components
│   │   ├── agent.ts               # Model definitions & agent settings
│   │   ├── instructions.md        # AI Agent system prompt/persona
│   │   ├── channels/              # Agent communication channel routing
│   │   │   └── eve.ts             
│   │   └── tools/                 # Custom tool definitions (TypeScript)
│   │       ├── search_jobs.ts     # Semantic job matching using Gemini
│   │       ├── match_resume.ts    # Job-resume alignment evaluation
│   │       ├── analyze_resume.ts  # Resume optimization & ATS analyzer
│   │       ├── career_coach.ts    # Tailored roadmaps & coaching content
│   │       ├── generate_email.ts  # Application email drafting
│   │       ├── generate_cover_letter.ts
│   │       └── application_tracker.ts
│   ├── shared/                    # Shared code (utilities, types, DB client)
│   └── package.json               # Agent dependencies and run scripts
├── database/                      # SQL Schema & Seeds
│   ├── schema.sql                 # Database structure SQL scripts
│   └── seed.sql                   # Initial seed data (default jobs/users)
├── frontend/                      # Next.js Application
│   ├── src/
│   │   ├── app/                   # App Router pages and dashboards
│   │   │   ├── dashboard/         # Application overview page
│   │   │   ├── resume/            # Resume parser and analyzer page
│   │   │   ├── jobs/              # Jobs board and matching tool
│   │   │   ├── career-coach/      # Interactive Recruiter AI chat window
│   │   │   └── api/               # API endpoints
│   │   └── components/            # Shared React UI components
│   ├── next.config.ts             # withEve configuration connecting the agent
│   └── package.json               # Next.js dependencies
└── db-fallback.json               # Autogenerated fallback database (local-only)
```

---

## 🚀 Setup & Installation

### 📋 Prerequisites

Make sure you have [Node.js 18+](https://nodejs.org/) and `npm` installed.

### 1. Clone & Initialize Environment Variables

In both `/agent` and `/frontend` directories, configure your environment variables:

**For the Agent (`/agent/.env`):**

Create an `.env` file inside `/agent` with the following variables:

```bash
# Gemini API Key (Required for the AI Agent)
GEMINI_API_KEY=your_gemini_api_key_here
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here

# Supabase Configuration (Optional - Falls back to local 'db-fallback.json' if blank)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

**For the Frontend (`/frontend/.env`):**
Create an `.env` file inside `/frontend` with the following variables:

```bash
# Gemini API Key (Required for client-side parsing)
GEMINI_API_KEY=your_gemini_api_key_here
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here

# Supabase Configuration (Optional - Falls back to local db if blank)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

---

### 2. Database Setup (Optional)

If you decide to use **Supabase** instead of the local filesystem database fallback:

1. Create a new Supabase Project.
2. Navigate to your Supabase SQL Editor and run the SQL scripts in [schema.sql](file:///c:/Users/Pratham/Desktop/Development/ai-job-hunter-eve/database/schema.sql) followed by [seed.sql](file:///c:/Users/Pratham/Desktop/Development/ai-job-hunter-eve/database/seed.sql).
3. Paste the project credentials into your `.env` files.

---

### 3. Install & Start Development Servers

You will run two local servers during development: one for the AI agent (which handles real-time execution and provides an interactive terminal UI), and one for the Next.js frontend client.

#### Step A: Run the Agent

Open a terminal at the root:

```bash
cd agent
npm install
npm run dev
```

*This starts the Eve development runtime and builds/watches the agent.*

#### Step B: Run the Frontend

Open a separate terminal at the root:

```bash
cd frontend
npm install
npm run dev
```

*This runs the Next.js dev server on [http://localhost:3000](http://localhost:3000).*

---

## 🤖 AI Agent & Custom Tools

The Eve Agent is configured in [agent.ts](file:///c:/Users/Pratham/Desktop/Development/ai-job-hunter-eve/agent/agent/agent.ts) and runs under the persona of a senior technical recruiter defined in [instructions.md](file:///c:/Users/Pratham/Desktop/Development/ai-job-hunter-eve/agent/agent/instructions.md). It implements the following set of tools to execute background operations on request:

1. **`search_jobs`**: Uses Gemini semantic matching to search jobs in the database by role, location, and seniority.
2. **`match_resume`**: Scores alignment between a candidate's resume and a job description, returning an ATS score out of 100 with comprehensive gaps analysis.
3. **`analyze_resume`**: Evaluates resume layouts, structures, and identifies missing keywords based on common industry standards.
4. **`generate_cover_letter`**: Automatically drafts targeted cover letters.
5. **`generate_email`**: Drafts highly professional follow-up or cold application outreach emails.
6. **`application_tracker`**: Synchronizes with the database to update the status of your applications (`applied`, `interviewing`, `offered`, `rejected`).
7. **`career_coach`**: Initiates mock interviews and outputs curated technical roadmaps based on resume gaps.

---

## 💡 Local Database Fallback

For ease of setup, if the `SUPABASE_URL` is omitted, the application automatically proxies queries through [db.ts](file:///c:/Users/Pratham/Desktop/Development/ai-job-hunter-eve/agent/shared/utils/db.ts) to a local JSON file (`db-fallback.json`). This file is preloaded with seed jobs on initialization, ensuring the application is fully functional out-of-the-box!
