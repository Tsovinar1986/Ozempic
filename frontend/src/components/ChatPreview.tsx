import { useEffect, useState } from "react";
import { Sparkles, Users } from "lucide-react";
import { LogoMark } from "./Logo";

const script = [
  { role: "user", text: "Week 2 on Ozempic and I feel queasy after dinner. Is that normal?" },
  {
    role: "assistant",
    text: "That's one of the most common things people mention in the first weeks, and for many it eases as the body adjusts. People often say smaller, slower meals and going easy on greasy food helped. If it's severe or you can't keep fluids down, call your doctor.",
  },
] as const;

/** Animated mock conversation for the landing page hero. */
export function ChatPreview() {
  const [typed, setTyped] = useState(0);
  const answer = script[1].text;
  useEffect(() => {
    const start = setTimeout(() => {
      const t = setInterval(() => setTyped((n) => (n >= answer.length ? (clearInterval(t), n) : n + 3)), 22);
    }, 1100);
    return () => clearTimeout(start);
  }, [answer.length]);

  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-brand-500/30 via-indigo-500/20 to-fuchsia-500/30 blur-2xl" />
      <div className="relative overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/40 ring-1 ring-white/10">
        <div className="flex items-center gap-3 border-b border-ink-100 px-5 py-4">
          <LogoMark className="size-9" />
          <div>
            <p className="text-sm font-bold text-ink-900">Cadence</p>
            <p className="flex items-center gap-1.5 text-xs text-brand-600">
              <span className="size-1.5 rounded-full bg-brand-500" /> Online · knows your plan
            </p>
          </div>
        </div>
        <div className="space-y-4 bg-ink-50/60 p-5 text-sm leading-6">
          <div className="ml-auto max-w-[85%] animate-fade-up rounded-2xl rounded-br-md bg-ink-900 px-4 py-3 text-white">{script[0].text}</div>
          <div className="max-w-[92%] animate-fade-up rounded-2xl rounded-bl-md bg-white px-4 py-3 text-ink-700 shadow-sm ring-1 ring-ink-100 [animation-delay:600ms]">
            {typed === 0 ? (
              <span className="flex gap-1 py-1.5">
                {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-blink rounded-full bg-ink-400" style={{ animationDelay: `${i * 0.2}s` }} />)}
              </span>
            ) : (
              answer.slice(0, typed)
            )}
          </div>
          {typed >= answer.length && (
            <div className="flex animate-fade-up flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 ring-1 ring-brand-200">
                <Users className="size-3.5" /> From real community experiences
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200">
                <Sparkles className="size-3.5" /> Tips for dinner
              </span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 border-t border-ink-100 px-4 py-3">
          <div className="flex-1 rounded-xl bg-ink-50 px-4 py-2.5 text-sm text-ink-400">Ask anything about your journey…</div>
          <div className="grid size-10 place-items-center rounded-xl bg-ink-900 text-white">↑</div>
        </div>
      </div>
    </div>
  );
}
