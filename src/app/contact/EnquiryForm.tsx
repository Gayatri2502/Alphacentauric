"use client";

import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import {
  BUDGET_OPTIONS,
  LIMITS,
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryField,
} from "@/lib/enquiry";
import { cn } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";

const inputClass =
  "mt-1.5 block w-full min-h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 aria-[invalid=true]:border-red-400";

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: EnquiryField;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`enquiry-${id}`} className="text-sm font-medium text-zinc-200">
        {label}
        {required ? <span className="text-primary"> *</span> : <span className="text-zinc-500"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`enquiry-${id}-error`} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

export function EnquiryForm() {
  const startedAt = useRef(Date.now());
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [formError, setFormError] = useState("");

  const describedBy = (field: EnquiryField) => (errors[field] ? `enquiry-${field}-error` : undefined);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: data.get("name"),
      email: data.get("email"),
      company: data.get("company"),
      country: data.get("country"),
      service: data.get("service"),
      budget: data.get("budget"),
      timeline: data.get("timeline"),
      message: data.get("message"),
      consent: data.get("consent") === "on",
      website: data.get("website"),
      startedAt: startedAt.current,
    };

    const check = validateEnquiry(payload);
    if (!check.ok) {
      setErrors(check.errors);
      setFormError("Please check the highlighted fields.");
      const first = Object.keys(check.errors)[0];
      form.querySelector<HTMLElement>(`#enquiry-${first}`)?.focus();
      return;
    }

    setErrors({});
    setFormError("");
    setStatus("submitting");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string; fields?: EnquiryErrors };
      if (!response.ok) {
        setErrors(result.fields ?? {});
        setFormError(result.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("success");
    } catch {
      setFormError("We couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-3 p-6 sm:p-8">
        <CheckCircle2 aria-hidden="true" className="size-8 text-primary" />
        <h3 className="text-xl font-semibold">Thanks, we have your enquiry.</h3>
        <p className="text-sm leading-relaxed text-zinc-300">
          We reply to every enquiry within one business day, usually with a few questions and a proposed call time.
        </p>
        <button
          type="button"
          onClick={() => {
            startedAt.current = Date.now();
            setStatus("idle");
          }}
          className="mt-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8" aria-describedby="enquiry-form-error">
      <Field id="name" label="Your name" required error={errors.name}>
        <input id="enquiry-name" name="name" autoComplete="name" maxLength={LIMITS.name} required aria-invalid={!!errors.name} aria-describedby={describedBy("name")} className={inputClass} />
      </Field>
      <Field id="email" label="Work email" required error={errors.email}>
        <input id="enquiry-email" name="email" type="email" autoComplete="email" maxLength={LIMITS.email} required aria-invalid={!!errors.email} aria-describedby={describedBy("email")} className={inputClass} />
      </Field>
      <Field id="company" label="Company" error={errors.company}>
        <input id="enquiry-company" name="company" autoComplete="organization" maxLength={LIMITS.company} aria-invalid={!!errors.company} aria-describedby={describedBy("company")} className={inputClass} />
      </Field>
      <Field id="country" label="Country" required error={errors.country}>
        <input id="enquiry-country" name="country" autoComplete="country-name" maxLength={LIMITS.country} required aria-invalid={!!errors.country} aria-describedby={describedBy("country")} className={inputClass} />
      </Field>
      <Field id="service" label="What do you need?" required error={errors.service}>
        <select id="enquiry-service" name="service" required defaultValue="" aria-invalid={!!errors.service} aria-describedby={describedBy("service")} className={inputClass}>
          <option value="" disabled>Choose one</option>
          {SERVICE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <Field id="budget" label="Budget (USD)" required error={errors.budget}>
        <select id="enquiry-budget" name="budget" required defaultValue="not-sure" aria-invalid={!!errors.budget} aria-describedby={describedBy("budget")} className={inputClass}>
          {BUDGET_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <Field id="timeline" label="Timeline" required error={errors.timeline}>
        <select id="enquiry-timeline" name="timeline" required defaultValue="exploring" aria-invalid={!!errors.timeline} aria-describedby={describedBy("timeline")} className={inputClass}>
          {TIMELINE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <div className="sm:col-span-2">
        <Field id="message" label="Tell us about the project" required error={errors.message}>
          <textarea id="enquiry-message" name="message" rows={5} minLength={LIMITS.messageMin} maxLength={LIMITS.messageMax} required placeholder="What are you trying to achieve, who will use it, and what do you have today?" aria-invalid={!!errors.message} aria-describedby={describedBy("message")} className={cn(inputClass, "resize-y")} />
        </Field>
      </div>

      {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="enquiry-website">Website</label>
        <input id="enquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-zinc-300">
          <input id="enquiry-consent" name="consent" type="checkbox" required aria-invalid={!!errors.consent} aria-describedby={describedBy("consent")} className="mt-0.5 size-4 shrink-0 accent-[hsl(var(--primary))]" />
          <span>I agree that Alphacentauric may store these details and contact me about this enquiry. We never sell or share your data.</span>
        </label>
        {errors.consent && <p id="enquiry-consent-error" className="mt-1.5 text-xs text-red-300">{errors.consent}</p>}
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p id="enquiry-form-error" role="alert" className="text-sm text-red-300">{formError}</p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          {submitting ? "Sending…" : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}
