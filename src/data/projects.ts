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
