/**
 * The agent team as shown in /hq. The agents run on the owner's Mac; their source
 * of truth is agents/src/team.mjs in the Alphacentauric-Studio-House repo.
 * Database ids stay "growth", "mimi", "ops".
 */
export type AgentId = "growth" | "mimi" | "ops";

export const AGENTS: Record<AgentId, { name: string; title: string; avatar: string; mission: string; teachable: boolean }> = {
  growth: {
    name: "Momo",
    title: "Head of Growth",
    avatar: "/agents/momo.webp",
    mission: "Scores enquiries, finds prospects, drafts intro emails for you to send.",
    teachable: true,
  },
  mimi: {
    name: "Mimi",
    title: "Chief Marketing Officer",
    avatar: "/agents/mimi.webp",
    mission: "Social posts and DM replies, only what you approve in her review page.",
    // Mimi's prompts live in n8n (mimi-social/config/mimi.config.json), not in agent_memory.
    teachable: false,
  },
  ops: {
    name: "Toto",
    title: "Head of Operations",
    avatar: "/agents/toto.webp",
    mission: "Daily check, hot-lead follow-ups and the Monday scorecard.",
    teachable: true,
  },
};

export const AGENT_ORDER: AgentId[] = ["growth", "mimi", "ops"];

export const agentLabel = (id: string) =>
  id in AGENTS ? `${AGENTS[id as AgentId].name}, ${AGENTS[id as AgentId].title}` : id === "human" ? "You" : id === "system" ? "System" : id;

/** Max notes per agent and characters per note (the agents read the same limits). */
export const PLAYBOOK_LIMIT = 10;
export const PLAYBOOK_NOTE_MAX = 300;
