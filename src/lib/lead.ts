/**
 * Shop lead form: options, validation and scoring, shared by the browser
 * form and the /api/leads route so they can never disagree.
 *
 * Leads go into the same `enquiries` table as the /contact form (so they flow
 * into the tracker's client journey), with service = what they asked about.
 */
import { storeConfig } from "@/config/store";
import { BUDGET_OPTIONS, LIMITS, SERVICE_OPTIONS, TIMELINE_OPTIONS } from "@/lib/enquiry";

export { BUDGET_OPTIONS, SERVICE_OPTIONS, TIMELINE_OPTIONS };

export const INDUSTRY_OPTIONS = [
  { value: "agency", label: "Agency or consultancy" },
  { value: "saas", label: "Software / SaaS" },
  { value: "ecommerce", label: "E-commerce or retail" },
  { value: "professional-services", label: "Professional services" },
  { value: "healthcare", label: "Healthcare" },
  { value: "education", label: "Education" },
  { value: "manufacturing", label: "Manufacturing or trade" },
  { value: "real-estate", label: "Real estate" },
  { value: "nonprofit", label: "Non-profit" },
  { value: "other", label: "Other" },
] as const;

export const HEARD_FROM_OPTIONS = [
  { value: "google", label: "Google search" },
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
  { value: "gumroad", label: "Gumroad" },
  { value: "referral", label: "A friend or client" },
  { value: "other", label: "Other" },
] as const;

type Value<T extends readonly { value: string }[]> = T[number]["value"];

export interface Lead {
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  job_title: string | null;
  industry: Value<typeof INDUSTRY_OPTIONS>;
  country: string;
  service: Value<typeof SERVICE_OPTIONS>;
  budget: Value<typeof BUDGET_OPTIONS>;
  timeline: Value<typeof TIMELINE_OPTIONS>;
  heard_from: Value<typeof HEARD_FROM_OPTIONS> | null;
  message: string;
}

export type LeadField = keyof Lead | "consent";
export type LeadErrors = Partial<Record<LeadField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s.-]{6,30}$/;
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const isOption = <T extends readonly { value: string }[]>(options: T, v: string): v is Value<T> => options.some((o) => o.value === v);

export function validateLead(input: unknown): { ok: true; lead: Lead } | { ok: false; errors: LeadErrors } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: LeadErrors = {};
  const name = text(raw.name);
  const email = text(raw.email).toLowerCase();
  const phone = text(raw.phone);
  const company = text(raw.company);
  const jobTitle = text(raw.job_title);
  const industry = text(raw.industry);
  const country = text(raw.country);
  const service = text(raw.service) || "digital-product";
  const budget = text(raw.budget) || "not-sure";
  const timeline = text(raw.timeline) || "exploring";
  const heardFrom = text(raw.heard_from);
  const message = text(raw.message);

  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > LIMITS.name) errors.name = `Please keep this under ${LIMITS.name} characters.`;
  if (!EMAIL.test(email) || email.length > LIMITS.email) errors.email = "Please enter a valid email.";
  if (phone && !PHONE.test(phone)) errors.phone = "Use digits, spaces and + only.";
  if (company.length > LIMITS.company) errors.company = `Please keep this under ${LIMITS.company} characters.`;
  if (jobTitle.length > 100) errors.job_title = "Please keep this under 100 characters.";
  if (!isOption(INDUSTRY_OPTIONS, industry)) errors.industry = "Please choose your industry.";
  if (!country) errors.country = "Please tell us where you're based.";
  else if (country.length > LIMITS.country) errors.country = `Please keep this under ${LIMITS.country} characters.`;
  if (!isOption(SERVICE_OPTIONS, service)) errors.service = "Please choose what you need.";
  if (!isOption(BUDGET_OPTIONS, budget)) errors.budget = "Please choose a budget range.";
  if (!isOption(TIMELINE_OPTIONS, timeline)) errors.timeline = "Please choose a timeline.";
  if (heardFrom && !isOption(HEARD_FROM_OPTIONS, heardFrom)) errors.heard_from = "Please choose an option.";
  if (message.length < LIMITS.messageMin) errors.message = `A sentence or two, please (at least ${LIMITS.messageMin} characters).`;
  else if (message.length > LIMITS.messageMax) errors.message = `Please keep this under ${LIMITS.messageMax} characters.`;
  if (raw.consent !== true) errors.consent = "Please agree so we can reply to you.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    lead: {
      name,
      email,
      phone: phone || null,
      company: company || null,
      job_title: jobTitle || null,
      industry: industry as Lead["industry"],
      country,
      service: service as Lead["service"],
      budget: budget as Lead["budget"],
      timeline: timeline as Lead["timeline"],
      heard_from: (heardFrom || null) as Lead["heard_from"],
      message,
    },
  };
}

/** 0–100 score from storeConfig.leadScoring. Higher = more likely to buy soon. */
export function scoreLead(lead: Lead): number {
  const rules = storeConfig.leadScoring;
  let score = (rules.budget[lead.budget] ?? 0) + (rules.timeline[lead.timeline] ?? 0);
  if (lead.company) score += rules.hasCompany;
  if (lead.phone) score += rules.hasPhone;
  const title = (lead.job_title ?? "").toLowerCase();
  if (rules.seniorTitleWords.some((word) => new RegExp(`\\b${word}\\b`).test(title))) score += rules.seniorTitle;
  return Math.max(0, Math.min(100, score));
}
