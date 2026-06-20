export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  resume_url: string;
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

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  job_url: string;
  description: string;
  created_at: string;
}

export interface Application {
  id: string;
  user_id: string;
  job_id: string;
  status: 'applied' | 'interviewing' | 'offered' | 'rejected';
  applied_at: string;
  job?: Job; // populated join
}

export interface AIReport {
  id: string;
  resume_id: string;
  job_id: string;
  match_score: number;
  analysis: {
    matchingSkills: string[];
    missingSkills: string[];
    strengths: string[];
    weaknesses: string[];
    atsIssues: string[];
    suggestions: string[];
    interviewReadiness?: string;
    learningRoadmap?: { week: string; topic: string; details: string }[];
    hiringProbability?: string;
  };
  created_at: string;
}
