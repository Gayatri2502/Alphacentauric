import type { Project } from "@/types";

/**
 * Case-study projects rendered at /projects/[slug].
 *
 * Every entry here must describe real, shipped work with working links.
 * Do not add invented metrics or placeholder URLs: these pages are read
 * by prospective clients, and unverifiable claims cost trust.
 */
export const projects: Project[] = [
  {
    id: "alphacentauric-studio-os",
    title: "Alphacentauric Studio OS",
    description: "The private system we run our own studio on: invoices and time tracking, a lead-to-client journey, and an AI agent HQ.",
    longDescription:
      "Before selling business systems to clients, we built one for ourselves. Studio OS tracks invoices, expenses, time and payments, moves each enquiry through a lead-to-client journey, and runs Agent HQ: three AI agents (Momo for growth, Mimi for marketing, Toto for operations) that research prospects, draft posts and emails, and prepare reports. Every outgoing email or post waits for a human approval. It is an internal tool, so there is no public demo; the screenshot shows its sample-data mode.",
    image: "/images/projects/studio-os.jpg",
    tags: ["Agentic AI", "Internal tools", "CRM"],
    category: "ai",
    featured: true,
    year: 2026,
    role: "Product, Design & Full-Stack Development",
    technologies: ["React", "Vite", "Firebase", "Supabase", "Ollama", "n8n"],
    highlights: [
      "Invoices, expenses, time tracking and payments in one workspace",
      "Lead-to-client journey with email templates for each stage",
      "Three AI agents on local open models, with a human approval step before anything is sent",
    ],
  },
  {
    id: "solar-sales-desk",
    title: "Solar Sales Desk",
    description: "Sales workspace for a solar distributor covering enquiries, quotations, approvals and orders.",
    longDescription:
      "An operations workspace that takes a solar distributor from first enquiry to confirmed order. Enquiries, quotations, internal approvals and orders live in one place instead of across spreadsheets and chat threads.",
    image: "/images/projects/solar-sales.jpg",
    tags: ["CRM", "Sales Operations", "Dashboard"],
    category: "web",
    featured: true,
    githubUrl: "https://github.com/Gayatri2502/solar-sales-desk",
    year: 2026,
    role: "Design & Full-Stack Development",
    technologies: ["TypeScript", "React"],
    highlights: [
      "Single pipeline from enquiry to quotation to order",
      "Approval step before quotations reach the customer",
    ],
  },
  {
    id: "multi-agent-research-assistant",
    title: "Multi-Agent Research Assistant",
    description: "Research assistant where several AI agents plan, gather and summarise findings together.",
    longDescription:
      "A research workflow split across cooperating agents built with LangGraph, AutoGen and LangChain, running on local models through Ollama so source material does not leave the machine.",
    image: "/images/projects/research.jpg",
    tags: ["Agentic AI", "LLMs", "LangGraph"],
    category: "ai",
    featured: true,
    githubUrl: "https://github.com/Gayatri2502/multi-agent-research-assistant-langgraph-autogen-langchain-ollama",
    liveUrl: "https://multi-agent-research-langgraph-autogen-langchain-ollama.vercel.app",
    year: 2026,
    role: "AI Engineering",
    technologies: ["Python", "LangGraph", "AutoGen", "LangChain", "Ollama"],
    highlights: [
      "Agents with separate roles coordinated through a graph workflow",
      "Runs on local open models via Ollama",
    ],
  },
  {
    id: "solariq",
    title: "SolarIQ",
    description: "Concept forecasting and operations dashboard for a solar plant: generation, inverter health, grid exchange and revenue.",
    longDescription:
      "SolarIQ turns generation forecasts, inverter telemetry, grid flows and tariff assumptions into day-to-day decisions for a 1 MW solar plant profile. It is a concept project: the plant and its data are generated sample data, not a client's plant. It compares several forecasting models on a held-out period and flags inverter anomalies, using a 228,096-row telemetry workbook covering generation, demand, inverters, weather, grid, tariff and battery data.",
    image: "/images/lab/solariq.jpg",
    tags: ["Concept", "Time Series", "Forecasting"],
    category: "ai",
    featured: true,
    githubUrl: "https://github.com/Gayatri2502/solariq-intelligence-using-time-series-forecasting-models",
    liveUrl: "https://alphacentauric-bi.vercel.app/",
    year: 2026,
    role: "Data Science & Dashboard Development",
    technologies: ["Python", "SARIMAX", "XGBoost", "Holt-Winters", "Isolation Forest"],
    highlights: [
      "Model comparison on a chronological holdout instead of a single headline accuracy number",
      "Inverter anomaly scores and expected-versus-actual output",
      "Advisory battery dispatch using linear programming",
    ],
  },
  {
    id: "folio-finance",
    title: "Folio Finance",
    description: "AI workspace that turns a conversation and uploaded documents into bank-ready business project and CMA reports.",
    longDescription:
      "Folio Finance helps small Indian businesses prepare project reports and CMA reports for loan applications. Owners talk through their business in English, Hindi or Marathi, upload statements and documents, review the figures the system extracts, and export the report as PDF, Word or Excel. Each extracted figure keeps a link to its source file so it can be checked.",
    image: "/images/projects/folio-finance-dashboard.jpg",
    tags: ["Generative AI", "Fintech", "SaaS"],
    category: "ai",
    featured: true,
    githubUrl: "https://github.com/Gayatri2502/AI-PRD",
    liveUrl: "https://folio-finance-red.vercel.app",
    year: 2026,
    role: "Product & Full-Stack Development",
    technologies: ["Next.js", "TypeScript", "Firebase", "Gemini"],
    highlights: [
      "Voice or typed interview in three languages",
      "Extracted figures keep their source file, page and a confidence level",
      "PDF, editable Word and formula-based Excel exports",
    ],
  },
  {
    id: "rally-blacktop",
    title: "Rally Blacktop",
    description: "Pickleball court booking site with a live calendar, singles and doubles sessions and a voice assistant.",
    longDescription:
      "A booking experience for a pickleball venue: players pick singles or doubles sessions from a live calendar, and a voice assistant interface helps them find a slot.",
    image: "/images/projects/rally-blacktop-booking.jpg",
    tags: ["Booking", "Website", "Voice UI"],
    category: "web",
    featured: true,
    liveUrl: "https://rally-blacktop.vercel.app/",
    year: 2026,
    role: "Design & Development",
    technologies: ["JavaScript"],
    highlights: [
      "Live availability calendar for singles and doubles sessions",
      "Voice assistant interface for booking",
    ],
  },
];
