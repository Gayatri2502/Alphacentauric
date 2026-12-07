import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Clock3, Globe2, ShieldCheck } from "lucide-react";

import ContactWithGlobe from "@/components/ui/contact-with-globe";
import { EnquiryForm } from "./EnquiryForm";
import { MeetingBooking } from "./MeetingBooking";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Tell us about your project. We build AI agents, automation, SaaS products and business systems for clients worldwide, quoted in USD.",
  path: "/contact",
});

const promises = [
  { icon: Clock3, text: "Reply within one business day" },
  { icon: Globe2, text: "Clients worldwide, quoted in USD" },
  { icon: ShieldCheck, text: "NDA available before you share details" },
];

export default function ContactPage() {
  return (
    <ContactWithGlobe
      title="Transform Your Business with AI & Scalable Digital Systems"
      subtitle="AI/ML Studio · Contact"
      description="From AI automation to custom SaaS platforms, we help businesses streamline operations, improve efficiency, and scale faster with modern technology."
    >
      <section
        id="enquiry"
        aria-labelledby="enquiry-title"
        className="relative mx-auto mb-12 grid max-w-6xl overflow-hidden rounded-3xl border border-white/15 bg-card text-left text-white lg:grid-cols-[minmax(230px,0.85fr)_minmax(0,2fr)]"
      >
        <div className="border-b border-white/10 p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <p className="mb-3 text-sm font-medium text-zinc-400">Alphacentauric Studio</p>
          <h2 id="enquiry-title" className="text-2xl font-semibold tracking-tight">Start a project</h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            Share a few details and we will come back with questions, a rough scope and a price range.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-zinc-200">
            {promises.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
                {text}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-zinc-400">
            Prefer to talk first? <a href="#schedule" className="font-semibold text-primary underline-offset-4 hover:underline">Book a free 30-minute call</a> below.
          </p>
        </div>
        <EnquiryForm />
      </section>
      <MeetingBooking />
    </ContactWithGlobe>
  );
}
