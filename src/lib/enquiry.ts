/**
 * Enquiry (lead) model shared by the contact form and the API route.
 * Keeping options and validation in one module means the browser and the
 * server can never disagree about what a valid enquiry is.
 */

export const SERVICE_OPTIONS = [
  { value: "ai-agents", label: "AI agents & automation" },
  { value: "saas-web-app", label: "Custom SaaS or web app" },
  { value: "crm-erp-dashboard", label: "CRM, ERP or admin dashboard" },
  { value: "website", label: "Business website" },
  { value: "digital-product", label: "Ready-made template or kit" },
  { value: "other", label: "Something else" },
] as const;

/** Budget bands in USD. Kept in line with docs/pricing-usd.md. */
export const BUDGET_OPTIONS = [
  { value: "under-1k", label: "Under $1,000" },
  { value: "1k-3k", label: "$1,000 – $3,000" },
  { value: "3k-8k", label: "$3,000 – $8,000" },
  { value: "8k-20k", label: "$8,000 – $20,000" },
  { value: "20k-plus", label: "$20,000+" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export const TIMELINE_OPTIONS = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-3-months", label: "Within 1–3 months" },
  { value: "3-plus-months", label: "In 3+ months" },
  { value: "exploring", label: "Just exploring" },
] as const;

type OptionValue<T extends readonly { value: string }[]> = T[number]["value"];

export interface Enquiry {
  name: string;
  email: string;
  company: string | null;
  country: string;
  service: OptionValue<typeof SERVICE_OPTIONS>;
  budget: OptionValue<typeof BUDGET_OPTIONS>;
  timeline: OptionValue<typeof TIMELINE_OPTIONS>;
  message: string;
}

export type EnquiryField = keyof Enquiry | "consent";
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const LIMITS = {
  name: 100,
  email: 254,
  company: 150,
  country: 80,
  messageMin: 20,
  messageMax: 4000,
} as const;

// Deliberately simple: a full RFC 5322 regex rejects real addresses.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isOption<T extends readonly { value: string }[]>(options: T, value: string): value is OptionValue<T> {
  return options.some((option) => option.value === value);
}

export type ValidationResult =
  | { ok: true; enquiry: Enquiry }
  | { ok: false; errors: EnquiryErrors };

/**
 * Validates untrusted input (form state or a parsed JSON body).
 * Unknown keys are ignored, so a client cannot set server-owned columns
 * such as `status` or `created_at`.
 */
export function validateEnquiry(input: unknown): ValidationResult {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: EnquiryErrors = {};

  const name = text(raw.name);
  const email = text(raw.email).toLowerCase();
  const company = text(raw.company);
  const country = text(raw.country);
  const service = text(raw.service);
  const budget = text(raw.budget) || "not-sure";
  const timeline = text(raw.timeline) || "exploring";
  const message = text(raw.message);

  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > LIMITS.name) errors.name = `Please keep this under ${LIMITS.name} characters.`;

  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.email) errors.email = "Please enter a valid work email.";

  if (company.length > LIMITS.company) errors.company = `Please keep this under ${LIMITS.company} characters.`;

  if (!country) errors.country = "Please tell us where you are based.";
  else if (country.length > LIMITS.country) errors.country = `Please keep this under ${LIMITS.country} characters.`;

  if (!isOption(SERVICE_OPTIONS, service)) errors.service = "Please choose what you need help with.";
  if (!isOption(BUDGET_OPTIONS, budget)) errors.budget = "Please choose a budget range.";
  if (!isOption(TIMELINE_OPTIONS, timeline)) errors.timeline = "Please choose a timeline.";

  if (message.length < LIMITS.messageMin) {
    errors.message = `A few more details help us reply properly (at least ${LIMITS.messageMin} characters).`;
  } else if (message.length > LIMITS.messageMax) {
    errors.message = `Please keep this under ${LIMITS.messageMax} characters.`;
  }

  if (raw.consent !== true) errors.consent = "Please agree so we can reply to you.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    enquiry: {
      name,
      email,
      company: company || null,
      country,
      service: service as Enquiry["service"],
      budget: budget as Enquiry["budget"],
      timeline: timeline as Enquiry["timeline"],
      message,
    },
  };
}
