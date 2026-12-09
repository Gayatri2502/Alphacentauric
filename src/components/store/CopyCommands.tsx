"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Terminal block with a Copy button that copies every command, one per line. */
export function CopyCommands({ commands }: { commands: string[] }) {
  const [copied, setCopied] = useState(false);
  const text = commands.join("\n");

  return (
    <div className="relative rounded-lg border border-border bg-black/60">
      <pre className="overflow-x-auto p-4 pr-24 font-mono text-[13px] leading-6 text-foreground/90">
        {commands.map((c) => (
          <div key={c}>
            <span aria-hidden="true" className="select-none text-muted-foreground">
              ${" "}
            </span>
            {c}
          </div>
        ))}
      </pre>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {
            setCopied(false);
          }
        }}
        className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-white/[0.06]"
      >
        {copied ? <Check aria-hidden="true" className="size-3.5 text-primary" /> : <Copy aria-hidden="true" className="size-3.5" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
