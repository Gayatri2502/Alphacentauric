"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { useToast } from "@/components/store/StoreProviders";
import {
  BUDGET_OPTIONS,
  HEARD_FROM_OPTIONS,
  INDUSTRY_OPTIONS,
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  validateLead,
  type LeadErrors,
  type LeadField,
} from "@/lib/lead";

const input =
  "mt-1 block w-full rounded-md border border-border bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-red-400/80";

function Field({ id, label, required, error, children, wide }: { id: LeadField; label: string; required?: boolean; error?: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={`lead-${id}`} className="text-[13px] font-medium text-foreground/80">
        {label}
        {required ? <span className="text-primary"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`lead-${id}-error`} className="mt-1 text-xs text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const fields: LeadField[] = ["name", "email", "phone", "company", "job_title", "industry", "country", "service", "budget", "timeline", "heard_from", "message"];

/** "Need it customised?" lead form for the shop. Posts to /api/leads. */
export function LeadForm() {
  const toast = useToast();
  const startedAt = useRef(Date.now());
  const [errors, setErrors] = useState<LeadErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  const describedBy = (id: LeadField) => (errors[id] ? `lead-${id}-error` : undefined);
  const invalid = (id: LeadField) => (errors[id] ? true : undefined);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = Object.fromEntries(fields.map((f) => [f, String(form.get(f) ?? "")]));
    payload.consent = form.get("consent") === "on";
    payload.website = String(form.get("website") ?? "");
    payload.startedAt = startedAt.current;

    const check = validateLead(payload);
    if (!check.ok) {
      setErrors(check.errors);
      toast({ tone: "error", title: "A few fields need attention", body: Object.values(check.errors)[0] });
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: LeadErrors };
      if (!response.ok) {
        if (data.fields) setErrors(data.fields);
        throw new Error(data.error ?? "Something went wrong.");
      }
      setStatus("done");
      toast({ tone: "success", title: "Request sent", body: "We reply within one business day." });
    } catch (error) {
      setStatus("idle");
      toast({ tone: "error", title: "We couldn't send that", body: error instanceof Error ? error.message : undefined });
    }
  }

  if (status === "done") {
    return (
      <div role="status" className="flex flex-col items-start gap-2 p-6">
        <CheckCircle2 aria-hidden="true" className="size-7 text-primary" />
        <h3 className="text-lg font-semibold">Thanks, we have your request.</h3>
        <p className="text-sm text-muted-foreground">You&apos;ll get a reply from us within one business day, usually with a few questions and a rough price.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-3.5 p-5 sm:grid-cols-2 sm:p-6">
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Field id="name" label="Name" required error={errors.name}>
        <input id="lead-name" name="name" autoComplete="name" className={input} aria-invalid={invalid("name")} aria-describedby={describedBy("name")} />
      </Field>
      <Field id="email" label="Work email" required error={errors.email}>
        <input id="lead-email" name="email" type="email" autoComplete="email" className={input} aria-invalid={invalid("email")} aria-describedby={describedBy("email")} />
      </Field>
      <Field id="phone" label="Phone / WhatsApp" error={errors.phone}>
        <input id="lead-phone" name="phone" type="tel" autoComplete="tel" placeholder="+1 555 010 2030" className={input} aria-invalid={invalid("phone")} aria-describedby={describedBy("phone")} />
      </Field>
      <Field id="company" label="Company" error={errors.company}>
        <input id="lead-company" name="company" autoComplete="organization" className={input} />
      </Field>
      <Field id="job_title" label="Job title" error={errors.job_title}>
        <input id="lead-job_title" name="job_title" autoComplete="organization-title" placeholder="e.g. Founder" className={input} />
      </Field>
      <Field id="industry" label="Industry" required error={errors.industry}>
        <select id="lead-industry" name="industry" defaultValue="" className={input} aria-invalid={invalid("industry")} aria-describedby={describedBy("industry")}>
          <option value="" disabled>
            Choose one
          </option>
          {INDUSTRY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="country" label="Country" required error={errors.country}>
        <input id="lead-country" name="country" autoComplete="country-name" placeholder="e.g. United States" className={input} aria-invalid={invalid("country")} aria-describedby={describedBy("country")} />
      </Field>
      <Field id="service" label="What do you need?" required error={errors.service}>
        <select id="lead-service" name="service" defaultValue="digital-product" className={input}>
          {SERVICE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="budget" label="Budget (USD)" error={errors.budget}>
        <select id="lead-budget" name="budget" defaultValue="not-sure" className={input}>
          {BUDGET_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="timeline" label="Timeline" error={errors.timeline}>
        <select id="lead-timeline" name="timeline" defaultValue="exploring" className={input}>
          {TIMELINE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="heard_from" label="How did you hear about us?" error={errors.heard_from} wide>
        <select id="lead-heard_from" name="heard_from" defaultValue="" className={input}>
          <option value="">Prefer not to say</option>
          {HEARD_FROM_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="message" label="Message" required error={errors.message} wide>
        <textarea
          id="lead-message"
          name="message"
          rows={4}
          placeholder="Which template, and what would you change? e.g. “Pipeline CRM with our logo and a Stripe invoice step.”"
          className={input}
          aria-invalid={invalid("message")}
          aria-describedby={describedBy("message")}
        />
      </Field>
      <label className="flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-0.5 size-4 accent-[hsl(var(--primary))]" aria-invalid={invalid("consent")} />
        <span>
          You can contact me about this request. We store it securely and never sell it.
          {errors.consent ? <span className="block text-red-300">{errors.consent}</span> : null}
        </span>
      </label>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {status === "sending" ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          Send request
        </button>
      </div>
    </form>
  );
}
