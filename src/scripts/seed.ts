/**
 * Development seed data.
 *
 * IMPORTANT: everything here is placeholder content for local development —
 * project names, metrics, and companies are illustrative, not real
 * achievements. Replace it all through the admin panel before deploying.
 *
 * Usage: npm run seed   (safe to re-run — it wipes and re-inserts content
 * collections; it never touches AdminUser, so run `create:admin` separately)
 */
import { connectDB, disconnectDB } from '../config/db';
import { Technology } from '../models/Technology';
import { Project } from '../models/Project';
import { Experience } from '../models/Experience';
import { Education } from '../models/Education';
import { Profile } from '../models/Profile';
import { SocialLink } from '../models/SocialLink';

const SAMPLE_NOTE =
  '\n\n[Sample seed data - replace via /admin. Not a real production case study.]';

const technologies = [
  { name: 'React', slug: 'react', icon: 'react', category: 'frontend', documentationUrl: 'https://react.dev', displayOrder: 1 },
  { name: 'TypeScript', slug: 'typescript', icon: 'typescript', category: 'language', documentationUrl: 'https://www.typescriptlang.org', displayOrder: 2 },
  { name: 'Next.js', slug: 'nextjs', icon: 'nextjs', category: 'frontend', documentationUrl: 'https://nextjs.org', displayOrder: 3 },
  { name: 'Tailwind CSS', slug: 'tailwindcss', icon: 'tailwindcss', category: 'frontend', documentationUrl: 'https://tailwindcss.com', displayOrder: 4 },
  { name: 'Node.js', slug: 'nodejs', icon: 'nodejs', category: 'backend', documentationUrl: 'https://nodejs.org', displayOrder: 5 },
  { name: 'Express', slug: 'express', icon: 'express', category: 'backend', documentationUrl: 'https://expressjs.com', displayOrder: 6 },
  { name: 'Python', slug: 'python', icon: 'python', category: 'language', documentationUrl: 'https://www.python.org', displayOrder: 7 },
  { name: 'MongoDB', slug: 'mongodb', icon: 'mongodb', category: 'database', documentationUrl: 'https://www.mongodb.com', displayOrder: 8 },
  { name: 'PostgreSQL', slug: 'postgresql', icon: 'postgresql', category: 'database', documentationUrl: 'https://www.postgresql.org', displayOrder: 9 },
  { name: 'Redis', slug: 'redis', icon: 'redis', category: 'database', documentationUrl: 'https://redis.io', displayOrder: 10 },
  { name: 'LangChain', slug: 'langchain', icon: 'langchain', category: 'ai-data', documentationUrl: 'https://www.langchain.com', displayOrder: 11 },
  { name: 'LangGraph', slug: 'langgraph', icon: 'langgraph', category: 'ai-data', documentationUrl: 'https://langchain-ai.github.io/langgraph/', displayOrder: 12 },
  { name: 'RAG', slug: 'rag', icon: 'rag', category: 'ai-data', documentationUrl: '', displayOrder: 13 },
  { name: 'LLMs', slug: 'llms', icon: 'llms', category: 'ai-data', documentationUrl: '', displayOrder: 14 },

  // Data engineering
  { name: 'Apache Spark', slug: 'spark', icon: 'spark', category: 'ai-data', documentationUrl: 'https://spark.apache.org', displayOrder: 15 },
  { name: 'Apache Airflow', slug: 'airflow', icon: 'airflow', category: 'ai-data', documentationUrl: 'https://airflow.apache.org', displayOrder: 16 },
  { name: 'Apache Kafka', slug: 'kafka', icon: 'kafka', category: 'ai-data', documentationUrl: 'https://kafka.apache.org', displayOrder: 17 },
  { name: 'dbt', slug: 'dbt', icon: 'dbt', category: 'ai-data', documentationUrl: 'https://www.getdbt.com', displayOrder: 18 },
  { name: 'Snowflake', slug: 'snowflake', icon: 'snowflake', category: 'ai-data', documentationUrl: 'https://www.snowflake.com', displayOrder: 19 },
  { name: 'Pandas', slug: 'pandas', icon: 'pandas', category: 'ai-data', documentationUrl: 'https://pandas.pydata.org', displayOrder: 20 },

  { name: 'Docker', slug: 'docker', icon: 'docker', category: 'devops', documentationUrl: 'https://www.docker.com', displayOrder: 21 },
  { name: 'AWS', slug: 'aws', icon: 'aws', category: 'devops', documentationUrl: 'https://aws.amazon.com', displayOrder: 22 },
  { name: 'GitHub Actions', slug: 'github-actions', icon: 'githubactions', category: 'devops', documentationUrl: 'https://github.com/features/actions', displayOrder: 23 },
];

async function main() {
  await connectDB();

  console.log('Seeding technologies...');
  await Technology.deleteMany({});
  const techDocs = await Technology.insertMany(technologies);
  const tid = (slug: string) => techDocs.find((t) => t.slug === slug)!._id;

  console.log('Seeding profile...');
  await Profile.deleteMany({});
  await Profile.create({
    name: 'Arnab Das',
    headline: 'Software Engineer - Full-Stack / AI / Systems',
    bio: 'I build full-stack systems, AI-powered applications, and data-driven products.' + SAMPLE_NOTE,
    location: 'India',
    email: 'hello@example.com',
    profileImage: { url: 'https://picsum.photos/seed/profile-portrait/800/800', publicId: 'seed/profile-portrait' },
    resumeUrl: '',
    availability: 'Open to select engagements',
    heroEyebrow: 'SOFTWARE ENGINEER',
    heroStatement: 'I build software that turns\ncomplex problems into\nsimple experiences.',
    heroCurrently: 'Building intelligent products',
    heroTimezone: 'IN / UTC+5:30',
    aboutText:
      'I work across the stack, from interface to infrastructure, with a focus on full-stack systems, AI-powered applications, and data-driven products.' +
      SAMPLE_NOTE,
    focusAreas: ['Frontend', 'Backend', 'AI / RAG', 'Data', 'Cloud'],
  });

  console.log('Seeding social links...');
  await SocialLink.deleteMany({});
  await SocialLink.insertMany([
    { platform: 'github', label: 'GitHub', url: 'https://github.com', displayOrder: 1, enabled: true },
    { platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com', displayOrder: 2, enabled: true },
    { platform: 'email', label: 'Email', url: 'mailto:hello@example.com', displayOrder: 3, enabled: true },
    { platform: 'twitter', label: 'X / Twitter', url: 'https://x.com', displayOrder: 4, enabled: true },
  ]);

  console.log('Seeding experience...');
  await Experience.deleteMany({});
  await Experience.insertMany([
    {
      company: 'Sample Technologies Inc.',
      position: 'Senior Software Engineer',
      location: 'Remote',
      startDate: new Date('2024-06-01'),
      current: true,
      description: 'Leading full-stack and AI feature development.' + SAMPLE_NOTE,
      responsibilities: [
        'Designed and shipped full-stack features end to end',
        'Built internal tooling to speed up the team release cycle',
        'Introduced RAG-based search across internal documentation',
      ],
      technologies: [tid('react'), tid('nodejs'), tid('typescript'), tid('mongodb'), tid('langchain')],
      displayOrder: 1,
    },
    {
      company: 'Sample Labs',
      position: 'Software Engineer',
      location: 'Remote',
      startDate: new Date('2022-07-01'),
      endDate: new Date('2024-05-31'),
      current: false,
      description: 'Full-stack engineering on core product surfaces.' + SAMPLE_NOTE,
      responsibilities: [
        'Built and maintained REST APIs serving production traffic',
        'Collaborated with design on the component system',
      ],
      technologies: [tid('react'), tid('express'), tid('postgresql'), tid('docker')],
      displayOrder: 2,
    },
    {
      company: 'Sample Studio',
      position: 'Software Developer',
      location: 'On-site',
      startDate: new Date('2021-01-01'),
      endDate: new Date('2022-06-30'),
      current: false,
      description: 'Early-career full-stack development role.' + SAMPLE_NOTE,
      responsibilities: ['Implemented features across the web application', 'Fixed bugs and wrote tests'],
      technologies: [tid('nodejs'), tid('mongodb')],
      displayOrder: 3,
    },
  ]);

  console.log('Seeding education...');
  await Education.deleteMany({});
  await Education.insertMany([
    {
      institution: 'Sample Institute of Technology',
      degree: 'B.Tech',
      field: 'Computer Science & Engineering',
      startDate: new Date('2017-08-01'),
      endDate: new Date('2021-06-01'),
      description: 'Coursework in data structures, algorithms, databases, and distributed systems.' + SAMPLE_NOTE,
      displayOrder: 1,
    },
  ]);

  console.log('Seeding projects...');
  await Project.deleteMany({});
  await Project.insertMany([
    {
      title: 'AI Insurance Intelligence Platform',
      slug: 'ai-insurance-intelligence-platform',
      shortDescription: 'An AI-powered platform that turns unstructured insurance documents into structured, actionable intelligence.',
      description:
        'A full-stack platform combining a document ingestion pipeline, a retrieval-augmented generation layer, and an operator dashboard for underwriting workflows.' +
        SAMPLE_NOTE,
      thumbnail: { url: 'https://picsum.photos/seed/nexcaliber/1600/1000', publicId: '' },
      images: [
        { url: 'https://picsum.photos/seed/nexcaliber-1/1600/1000', publicId: 'seed/nexcaliber-1', alt: 'Dashboard overview', displayOrder: 1 },
        { url: 'https://picsum.photos/seed/nexcaliber-2/1600/1000', publicId: 'seed/nexcaliber-2', alt: 'Document pipeline', displayOrder: 2 },
      ],
      featured: true,
      published: true,
      displayOrder: 1,
      year: 2026,
      role: 'Full-Stack Engineer',
      liveUrl: '',
      githubUrl: '',
      challenges: 'Parsing highly inconsistent unstructured PDFs at scale while keeping extraction latency low.' + SAMPLE_NOTE,
      solution: 'A streaming ingestion pipeline with a LangGraph-orchestrated extraction agent and a human-in-the-loop review queue.',
      results: 'Reduced manual document review time in internal testing.' + SAMPLE_NOTE,
      technologies: [tid('react'), tid('nodejs'), tid('python'), tid('langgraph'), tid('mongodb')],
    },
    {
      title: 'Food Ordering Platform',
      slug: 'food-ordering-platform',
      shortDescription: 'A multi-vendor food ordering platform with real-time order tracking.',
      description: 'A consumer-facing ordering experience paired with a vendor dashboard for menu and order management.' + SAMPLE_NOTE,
      thumbnail: { url: 'https://picsum.photos/seed/foodway/1600/1000', publicId: '' },
      images: [{ url: 'https://picsum.photos/seed/foodway-1/1600/1000', publicId: 'seed/foodway-1', alt: 'Order flow', displayOrder: 1 }],
      featured: true,
      published: true,
      displayOrder: 2,
      year: 2025,
      role: 'Full-Stack Engineer',
      liveUrl: '',
      githubUrl: '',
      challenges: 'Keeping order state in sync across customer, vendor, and courier views in real time.' + SAMPLE_NOTE,
      solution: 'A WebSocket-based event layer on top of a REST API with optimistic UI updates.',
      results: 'Sample project - illustrative results only.' + SAMPLE_NOTE,
      technologies: [tid('react'), tid('nodejs'), tid('express'), tid('mongodb')],
    },
    {
      title: 'Analytics Dashboard',
      slug: 'analytics-dashboard',
      shortDescription: 'An internal analytics dashboard for visualizing product usage metrics.',
      description: 'A configurable dashboard for querying and visualizing product telemetry.' + SAMPLE_NOTE,
      thumbnail: { url: 'https://picsum.photos/seed/analytics/1600/1000', publicId: '' },
      images: [],
      featured: false,
      published: true,
      displayOrder: 3,
      year: 2025,
      role: 'Frontend Engineer',
      liveUrl: '',
      githubUrl: '',
      challenges: 'Rendering large time-series datasets without blocking the main thread.' + SAMPLE_NOTE,
      solution: 'Virtualized charts with server-side aggregation and incremental data loading.',
      results: 'Sample project - illustrative results only.' + SAMPLE_NOTE,
      technologies: [tid('react'), tid('typescript'), tid('postgresql'), tid('docker')],
    },
    {
      title: 'Developer Productivity Platform',
      slug: 'developer-productivity-platform',
      shortDescription: 'Internal tooling that streamlines local environment setup and release workflows.',
      description: 'A CLI and web dashboard pairing to reduce onboarding time for engineers.' + SAMPLE_NOTE,
      thumbnail: { url: 'https://picsum.photos/seed/devplatform/1600/1000', publicId: '' },
      images: [],
      featured: false,
      published: true,
      displayOrder: 4,
      year: 2024,
      role: 'Full-Stack Engineer',
      liveUrl: '',
      githubUrl: '',
      challenges: 'Standardizing inconsistent local dev environments across a growing team.' + SAMPLE_NOTE,
      solution: 'A declarative config format plus a CLI that provisions services and seeds data automatically.',
      results: 'Sample project - illustrative results only.' + SAMPLE_NOTE,
      technologies: [tid('typescript'), tid('nodejs'), tid('redis'), tid('docker')],
    },
    {
      title: 'AI Knowledge Assistant',
      slug: 'ai-knowledge-assistant',
      shortDescription: 'A retrieval-augmented assistant for querying internal documentation in natural language.',
      description: 'A RAG pipeline over internal docs with a chat interface and citation-backed answers.' + SAMPLE_NOTE,
      thumbnail: { url: 'https://picsum.photos/seed/knowledge/1600/1000', publicId: '' },
      images: [],
      featured: false,
      published: true,
      displayOrder: 5,
      year: 2024,
      role: 'AI Engineer',
      liveUrl: '',
      githubUrl: '',
      challenges: 'Keeping answers grounded and traceable back to source documents.' + SAMPLE_NOTE,
      solution: 'Chunked embeddings with a citation-enforcing prompt strategy and a LangChain retrieval pipeline.',
      results: 'Sample project - illustrative results only.' + SAMPLE_NOTE,
      technologies: [tid('python'), tid('langchain'), tid('rag'), tid('mongodb')],
    },
  ]);

  console.log('Seed complete.');
  await disconnectDB();
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
