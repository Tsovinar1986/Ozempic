import type { ReactNode } from "react";
import { LogoMark } from "./Logo";

export function BotAvatar({ className = "size-8" }: { className?: string }) {
  return (
    <span className="relative shrink-0">
      <LogoMark className={className} />
      <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-brand-500 ring-2 ring-white" />
    </span>
  );
}

export function TypingDots() {
  return (
    <span className="flex gap-1 py-1.5" aria-label="Cadence is typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-2 animate-blink rounded-full bg-ink-300" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </span>
  );
}

/** Minimal formatting for replies: paragraphs, bullet lists and **bold**. */
export function RichText({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-semibold text-ink-900">{part.slice(2, -2)}</strong> : part,
    );
  return (
    <div className="space-y-2.5">
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split("\n");
        const bullets = lines.filter((l) => /^\s*([-*•]|\d+\.)\s+/.test(l));
        if (bullets.length && bullets.length >= lines.length - 1) {
          const lead = bullets.length < lines.length ? lines[0] : null;
          return (
            <div key={i}>
              {lead && <p>{inline(lead)}</p>}
              <ul className="mt-1 list-disc space-y-1 pl-5 marker:text-brand-500">
                {bullets.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ""))}</li>)}
              </ul>
            </div>
          );
        }
        return <p key={i} className="whitespace-pre-wrap">{inline(block)}</p>;
      })}
    </div>
  );
}

export function Bubble({ from, children, time, avatar = true }: { from: "bot" | "user"; children: ReactNode; time?: string; avatar?: boolean }) {
  const bot = from === "bot";
  return (
    <div className={`flex animate-fade-up items-end gap-2.5 ${bot ? "" : "justify-end"}`}>
      {bot && (avatar ? <BotAvatar /> : <span className="w-8 shrink-0" />)}
      <div className={`max-w-[82%] ${bot ? "" : "text-right"}`}>
        <div
          className={`inline-block px-4 py-2.5 text-left text-[15px] leading-6 ${
            bot ? "rounded-2xl rounded-bl-md bg-white text-ink-700 shadow-sm ring-1 ring-ink-100" : "rounded-2xl rounded-br-md bg-ink-900 text-white"
          }`}
        >
          {children}
        </div>
        {time && <p className={`mt-1 px-1 text-[11px] text-ink-400 ${bot ? "" : "text-right"}`}>{time}</p>}
      </div>
    </div>
  );
}

export function QuickReplies({ items, onPick, disabled }: { items: string[]; onPick: (s: string) => void; disabled?: boolean }) {
  if (!items.length) return null;
  return (
    <div className="flex animate-fade-up flex-wrap gap-2 pl-10">
      {items.map((s) => (
        <button
          key={s}
          disabled={disabled}
          onClick={() => onPick(s)}
          className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-50 hover:ring-brand-400 disabled:opacity-50"
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export const clock = (d: Date | string = new Date()) =>
  new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
