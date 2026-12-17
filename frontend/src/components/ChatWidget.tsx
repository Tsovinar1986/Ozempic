import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, MessageCircle, Sparkles, X } from "lucide-react";
import { streamDemo } from "../lib/api";
import { speak, stopSpeaking, useListen } from "../lib/speech";
import { MicButton } from "./MicButton";
import { useAuth } from "../lib/auth";
import { BotAvatar, Bubble, QuickReplies, RichText, TypingDots, clock } from "./chat";
import { ButtonLink } from "./ui";

type Msg = { id: number; from: "bot" | "user"; text: string; time: string };
const STARTERS = ["What helps with nausea?", "What should I eat on injection day?", "I've hit a plateau"];

/** Floating "try Cadence" chatbot for the public pages (no account, demo answers). */
export function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(() => location.hash === "#chat");
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, from: "bot", text: "Hi! I'm **Cadence**, your GLP-1 companion.", time: clock() },
    { id: 1, from: "bot", text: "Ask me anything about Ozempic, Wegovy, Mounjaro or Zepbound: side effects, food, dose steps, plateaus…", time: clock() },
  ]);
  const [suggestions, setSuggestions] = useState(STARTERS);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const replies = msgs.filter((m) => m.from === "bot").length - 2;

  useEffect(() => { const t = setTimeout(() => setNudge(true), 4000); return () => clearTimeout(t); }, []);
  // Links to "#chat" (like "Try it now" on the landing page) open the bubble.
  useEffect(() => {
    const onHash = () => location.hash === "#chat" && setOpen(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, open, busy]);

  const send = async (text: string, spoken = false) => {
    const content = text.trim();
    if (!content || busy) return;
    setInput("");
    setSuggestions([]);
    const replyId = Date.now() + 1;
    setMsgs((m) => [...m, { id: Date.now(), from: "user", text: content, time: clock() }]);
    setBusy(true);
    let full = "";
    try {
      let started = false;
      await streamDemo(content, {
        onDelta: (t) => {
          full += t;
          setMsgs((m) => (started ? m.map((x) => (x.id === replyId ? { ...x, text: x.text + t } : x)) : [...m, { id: replyId, from: "bot", text: t, time: clock() }]));
          started = true;
        },
        onSuggestions: setSuggestions,
      });
      if (spoken) speak(full);
    } catch (e) {
      setMsgs((m) => [...m, { id: replyId, from: "bot", text: (e as Error).message, time: clock() }]);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => { e.preventDefault(); send(input); };
  // Speak a question; it's sent when you stop talking and the answer is read aloud.
  const mic = useListen({ onText: setInput, onDone: (t) => { if (t) send(t, true); } });
  const streamingStarted = msgs[msgs.length - 1]?.from === "bot" && busy;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[min(600px,calc(100dvh-7rem))] w-[min(390px,calc(100vw-2.5rem))] animate-fade-up flex-col overflow-hidden rounded-3xl bg-ink-50 shadow-2xl shadow-ink-900/25 ring-1 ring-ink-200">
          <div className="flex items-center gap-3 bg-ink-950 px-4 py-3.5 text-white">
            <BotAvatar className="size-9" />
            <div className="flex-1">
              <p className="text-sm font-bold">Cadence</p>
              <p className="text-xs text-brand-300">{busy ? "typing…" : "Online · replies instantly"}</p>
            </div>
            <button onClick={() => { setOpen(false); mic.cancel(); stopSpeaking(); }} className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Close chat"><X className="size-5" /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <Bubble key={m.id} from={m.from} avatar={m.from === "bot" && msgs[i + 1]?.from !== "bot"} time={msgs[i + 1]?.from === m.from ? undefined : m.time}>
                {m.from === "bot" ? <RichText text={m.text} /> : m.text}
              </Bubble>
            ))}
            {busy && !streamingStarted && <Bubble from="bot"><TypingDots /></Bubble>}
            {!busy && <QuickReplies items={suggestions} onPick={send} />}
            {!user && replies >= 2 && !busy && (
              <div className="ml-10 animate-fade-up rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-500 p-4 text-white">
                <p className="flex items-center gap-2 text-sm font-bold"><Sparkles className="size-4" /> Want answers for your plan?</p>
                <p className="mt-1 text-sm text-white/85">Create a free account to save chats and get replies tailored to your medication and goals.</p>
                <ButtonLink to="/signup" variant="light" className="mt-3 w-full py-2">Create free account</ButtonLink>
                <a href="/signin" className="mt-2 block text-center text-xs font-medium text-white/85 underline-offset-2 hover:underline">or continue as a guest</a>
              </div>
            )}
            <div ref={bottom} />
          </div>
          <form onSubmit={submit} className="border-t border-ink-100 bg-white p-3">
            <div className="flex items-center gap-2 rounded-2xl bg-ink-50 p-1.5 ring-1 ring-ink-100 focus-within:ring-2 focus-within:ring-brand-500">
              {mic.supported && <MicButton listening={mic.listening} onClick={mic.listening ? mic.stop : mic.start} className="size-9" />}
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} placeholder={mic.listening ? "Listening… speak now" : "Type or tap the mic…"} className="flex-1 bg-transparent px-2.5 text-sm outline-none placeholder:text-ink-400" />
              <button disabled={!input.trim() || busy} className="grid size-9 place-items-center rounded-xl bg-ink-900 text-white disabled:bg-ink-200" aria-label="Send"><ArrowUp className="size-4" /></button>
            </div>
            <p className="mt-2 text-center text-[11px] text-ink-400">{mic.error ?? "Information and support, not medical advice."}</p>
          </form>
        </div>
      )}
      {!open && nudge && (
        <button onClick={() => setOpen(true)} className="max-w-60 animate-fade-up rounded-2xl rounded-br-md bg-white px-4 py-3 text-left text-sm text-ink-700 shadow-xl shadow-ink-900/10 ring-1 ring-ink-100">
          <span className="font-semibold text-ink-900">Got a question?</span> Try Cadence, no sign-up needed.
        </button>
      )}
      <button
        onClick={() => { setOpen(!open); setNudge(false); }}
        className="relative grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-xl shadow-indigo-600/30 transition hover:scale-105"
        aria-label={open ? "Close chat" : "Chat with Cadence"}
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-brand-400 opacity-25" />}
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  );
}
