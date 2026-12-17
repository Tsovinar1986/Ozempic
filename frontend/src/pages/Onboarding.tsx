// Onboarding as a conversation: Cadence asks one question at a time; answers are quick replies.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowUp, Check, RotateCcw } from "lucide-react";
import { Logo } from "../components/Logo";
import { Bubble, RichText, TypingDots } from "../components/chat";
import { Alert, Button, Spinner } from "../components/ui";
import { api, type Profile } from "../lib/api";
import { useListen } from "../lib/speech";
import { MicButton } from "../components/MicButton";
import { useAuth } from "../lib/auth";

const MEDS = ["Ozempic", "Wegovy", "Mounjaro", "Zepbound", "Compounded semaglutide", "Compounded tirzepatide", "Not started yet"];
const GOALS = ["Lose weight", "Manage blood sugar", "Build healthy habits", "Handle side effects", "Keep muscle & strength", "Stay motivated"];
const CONCERNS = ["Nausea", "Constipation", "Fatigue", "Hair loss", "Food noise", "Plateaus", "Cost & supply", "Dose increases"];
const TONES: Record<Profile["tone"], string> = { warm: "Warm & encouraging", direct: "Short & direct", detailed: "Detailed, with the why" };

type StepId = "medication" | "dose" | "started_on" | "goals" | "concerns" | "tone" | "done";
type Line = { from: "bot" | "user"; text: string };

const EMPTY: Profile = { medication: null, dose: null, started_on: null, goals: [], concerns: [], tone: "warm" };

function nextStep(step: StepId, p: Profile): StepId {
  const order: StepId[] = ["medication", "dose", "started_on", "goals", "concerns", "tone", "done"];
  let i = order.indexOf(step) + 1;
  if (p.medication === "Not started yet") while (order[i] === "dose" || order[i] === "started_on") i++;
  return order[i];
}

function question(step: StepId, p: Profile, name: string): string[] {
  switch (step) {
    case "medication": return [`Hi ${name}! I'm **Cadence**. I'll ask a few quick questions so my answers fit you.`, "Which medication are you taking?"];
    case "dose": return [`Got it, ${p.medication}.`, "What dose are you on right now? (For example: 0.5 mg weekly.)"];
    case "started_on": return ["And when did you start?"];
    case "goals": return [p.medication === "Not started yet" ? "No problem, I can help you get ready." : "Thanks!", "What matters most to you? Pick as many as you like."];
    case "concerns": return ["Is anything on your mind right now?"];
    case "tone": return ["Last one: how should I talk to you?"];
    case "done": return [`All set, ${name}! I'll keep this in mind in every answer. You can ask me anything, any time.`];
  }
}

export default function Onboarding() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const name = !user || user.is_guest ? "there" : user.name.split(" ")[0];
  const [lines, setLines] = useState<Line[]>([]);
  const [step, setStep] = useState<StepId>("medication");
  const [typing, setTyping] = useState(true);
  const [p, setP] = useState<Profile>(EMPTY);
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  // Cadence "types" each question, then shows it.
  useEffect(() => {
    setTyping(true);
    const parts = question(step, p, name);
    const timers = parts.map((t, i) => setTimeout(() => {
      setLines((l) => [...l, { from: "bot", text: t }]);
      if (i === parts.length - 1) setTyping(false);
    }, 550 + i * 650));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [lines, typing, step]);

  const save = () => {
    setError(null);
    setSaving(true);
    api.saveProfile({ ...p, completed: true })
      .then(refresh)
      .then(() => setTimeout(() => {
        const next = params.get("next");
        navigate(next?.startsWith("/") ? next : "/app", { replace: true });
      }, 1800))
      .catch((e) => { setError((e as Error).message); setSaving(false); });
  };
  useEffect(() => {
    if (step === "done") save();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const answer = (shown: string, patch: Partial<Profile>) => {
    const updated = { ...p, ...patch };
    setP(updated);
    setLines((l) => [...l, { from: "user", text: shown }]);
    setPicked([]);
    setText("");
    setStep(nextStep(step, updated));
  };

  const mic = useListen({ onText: setText, onDone: (t) => { if (t && step === "dose") answer(t, { dose: t }); } });

  const restart = () => { setLines([]); setP(EMPTY); setPicked([]); setText(""); setError(null); setStep("medication"); };
  const toggle = (v: string) => setPicked((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  const submitText = (e: FormEvent) => {
    e.preventDefault();
    if (step === "dose" && text.trim()) answer(text.trim(), { dose: text.trim() });
    if (step === "started_on" && text) answer(new Date(text + "T00:00").toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" }), { started_on: text });
  };

  const chip = "rounded-full bg-white px-4 py-2 text-sm font-medium text-ink-700 ring-1 ring-ink-200 transition hover:ring-brand-400 hover:text-brand-700";
  const chipOn = "rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 ring-2 ring-brand-500";

  const replies = typing ? null : (() => {
    switch (step) {
      case "medication":
        return <div className="flex flex-wrap gap-2">{MEDS.map((m) => <button key={m} className={chip} onClick={() => answer(m, { medication: m })}>{m}</button>)}</div>;
      case "dose":
      case "started_on":
        return (
          <form onSubmit={submitText} className="flex flex-wrap items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-2xl bg-white p-1.5 ring-1 ring-ink-200 focus-within:ring-2 focus-within:ring-brand-500">
              {step === "dose" && mic.supported && <MicButton listening={mic.listening} onClick={mic.listening ? mic.stop : mic.start} className="size-9" />}
              <input autoFocus type={step === "dose" ? "text" : "date"} max={new Date().toISOString().slice(0, 10)} value={text} maxLength={40}
                onChange={(e) => setText(e.target.value)} placeholder={step === "dose" ? "e.g. 0.5 mg weekly" : ""}
                className="min-w-0 flex-1 bg-transparent px-2.5 py-1.5 text-sm outline-none" />
              <button disabled={!text.trim()} className="grid size-9 place-items-center rounded-xl bg-ink-900 text-white disabled:bg-ink-200" aria-label="Send"><ArrowUp className="size-4" /></button>
            </div>
            <button type="button" className={chip} onClick={() => answer(step === "dose" ? "I'm not sure" : "Skip", {})}>{step === "dose" ? "Not sure" : "Skip"}</button>
          </form>
        );
      case "goals":
      case "concerns": {
        const opts = step === "goals" ? GOALS : CONCERNS;
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {opts.map((o) => (
                <button key={o} className={picked.includes(o) ? chipOn : chip} onClick={() => toggle(o)}>
                  {picked.includes(o) && <Check className="mr-1 inline size-3.5" />}{o}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button disabled={step === "goals" && !picked.length} onClick={() => answer(picked.length ? picked.join(", ") : "Nothing right now", { [step]: picked })}>
                {picked.length ? `Done (${picked.length})` : step === "goals" ? "Pick at least one" : "Nothing right now"}
              </Button>
            </div>
          </div>
        );
      }
      case "tone":
        return <div className="flex flex-wrap gap-2">{(Object.keys(TONES) as Profile["tone"][]).map((t) => <button key={t} className={chip} onClick={() => answer(TONES[t], { tone: t })}>{TONES[t]}</button>)}</div>;
      default:
        return null;
    }
  })();

  const total = p.medication === "Not started yet" ? 4 : 6;
  const order: StepId[] = ["medication", "dose", "started_on", "goals", "concerns", "tone", "done"].filter((s) => p.medication !== "Not started yet" || (s !== "dose" && s !== "started_on")) as StepId[];
  const progress = Math.min(order.indexOf(step), total) / total;

  return (
    <div className="flex h-dvh flex-col bg-ink-50">
      <header className="border-b border-ink-100 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-3">
          <Logo />
          <button onClick={restart} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-400 hover:text-ink-800"><RotateCcw className="size-4" /> Start over</button>
        </div>
        <div className="h-1 bg-ink-100"><div className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 transition-all duration-500" style={{ width: `${progress * 100}%` }} /></div>
      </header>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl space-y-3 px-5 py-8">
          {lines.map((l, i) => (
            <Bubble key={i} from={l.from} avatar={l.from === "bot" && lines[i + 1]?.from !== "bot" && !(typing && i === lines.length - 1)}>
              {l.from === "bot" ? <RichText text={l.text} /> : l.text}
            </Bubble>
          ))}
          {typing && <Bubble from="bot"><TypingDots /></Bubble>}
          {step === "done" && saving && !typing && <p className="flex items-center justify-center gap-2 pt-4 text-sm text-ink-500"><Spinner /> Opening your chat…</p>}
          {error && <Alert>{error} <button className="font-semibold underline" onClick={save}>Try again</button></Alert>}
          <div ref={bottom} />
        </div>
      </main>
      {replies && (
        <footer className="border-t border-ink-100 bg-white/90 backdrop-blur">
          <div className="mx-auto max-w-2xl animate-fade-up px-5 py-4">{replies}</div>
        </footer>
      )}
    </div>
  );
}
