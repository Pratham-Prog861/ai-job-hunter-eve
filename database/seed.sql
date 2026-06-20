-- Seed script for AI Job Hunter

-- Insert a default demo user
INSERT INTO users (id, name, email)
VALUES ('00000000-0000-0000-0000-000000000000', 'Demo Candidate', 'demo@candidate.com')
ON CONFLICT (email) DO NOTHING;

-- Seed Mock Jobs
INSERT INTO jobs (id, title, company, location, salary, job_url, description)
VALUES 
('00000000-0000-0000-0000-000000000001', 'Frontend Engineer (React & TypeScript)', 'TechNova Solutions', 'San Francisco, CA (Hybrid)', '$120,000 - $150,000', 'https://technova.io/careers/frontend-engineer', 'We are looking for a Senior Frontend Engineer with strong React, TypeScript, and Tailwind CSS skills. You will lead the development of our dashboard and UI library.'),

('00000000-0000-0000-0000-000000000002', 'Fullstack Developer (Next.js & Node.js)', 'SaaSify Inc.', 'Remote (US/Canada)', '$110,000 - $140,000', 'https://saasify.inc/jobs/fullstack-dev', 'Join our fast-growing SaaS startup. Experience with Next.js App Router, Tailwind CSS, PostgreSQL, and Node.js backend services is required.'),

('00000000-0000-0000-0000-000000000003', 'Backend Engineer (Node.js & Postgres)', 'DataStream Group', 'New York, NY', '$130,000 - $160,000', 'https://datastream.group/careers/backend-eng', 'Build robust and scalable backend services. Experience with TypeScript, Express, PostgreSQL, Redis, and message brokers is key.'),

('00000000-0000-0000-0000-000000000004', 'Software Engineer (Generative AI / LLMs)', 'Aether AI', 'San Francisco, CA', '$150,000 - $190,000', 'https://aetherai.com/jobs/ai-software-engineer', 'Design and implement workflows using Gemini, Claude, and OpenAI APIs. Experience with agentic frameworks and prompt engineering is highly valued.'),

('00000000-0000-0000-0000-000000000005', 'Junior Frontend Developer', 'WebCraft Agency', 'Austin, TX (On-site)', '$75,000 - $90,000', 'https://webcraft.agency/careers/jr-frontend', 'Kickstart your frontend career! Build beautiful client websites using HTML, CSS, JavaScript, and React. Excellent mentoring provided.')
ON CONFLICT (id) DO NOTHING;
