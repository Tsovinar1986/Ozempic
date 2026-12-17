import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AudioLines, ArrowUp, ExternalLink, Info, Phone, Square, Users, Volume2, VolumeX } from "lucide-react";
import { BotAvatar, Bubble, QuickReplies, RichText, TypingDots, clock } from "../../components/chat";
import { api, streamMessage, type ChatMessage, type Source } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { notifyConversationsChanged } from "../../lib/chatEvents";
import { canListen, speak, stopSpeaking, useListen } from "../../lib/speech";
import { MicButton } from "../../components/MicButton";
import { VoiceMode } from "../../components/VoiceMode";

const STARTERS = ["What helps with nausea?", "What should I eat on injection day?", "I've hit a plateau", "Help me prepare questions for my doctor"];

function Sources({ items }: { items: Source[] }) {
  return (
    <details className="ml-10 max-w-[82%] rounded-2xl bg-white p-3 text-sm ring-1 ring-ink-100">
      <summary className="flex cursor-pointer items-center gap-2 font-semibold text-ink-700"><Users className="size-4 text-brand-600" /> {items.length} community experiences</summary>
      <ul className="mt-3 space-y-3">
        {items.map((s, i) => (
          <li key={i} className="rounded-xl bg-ink-50 p-3">
            <p className="text-ink-600">“{s.excerpt}{s.excerpt.length >= 220 ? "…" : ""}”</p>
            <a href={s.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline">r/{s.subreddit} · {s.date} <ExternalLink className="size-3" /></a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sources, setSources] = useState<Record<string, Source[]>>({});
  const [suggestions, setSuggestions] = useState<string[]>(STARTERS);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceReplies, setVoiceReplies] = useState(false);
  const [talkMode, setTalkMode] = useState(false);
  const [mode, setMode] = useState<"claude" | "demo" | null>(null);
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const skipLoad = useRef(false);

  useEffect(() => { api.health().then((h) => setMode(h.assistant)).catch(() => {}); }, []);

  useEffect(() => {
    setError(null);
    if (!id) { setMessages([]); setSuggestions(STARTERS); return; }
    if (skipLoad.current) { skipLoad.current = false; return; } // just created; messages are on screen
    api.conversation(Number(id)).then((c) => { setMessages(c.messages); setSuggestions([]); }).catch(() => navigate("/app", { replace: true }));
  }, [id, navigate]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, streaming]);

  const send = async (text: string, opts: { speakReply?: boolean } = {}): Promise<string> => {
    const content = text.trim();
    if (!content || streaming) return "";
    setError(null);
    setInput("");
    setSuggestions([]);
    let convoId = id ? Number(id) : null;
    const isNew = !convoId;
    try {
      if (!convoId) convoId = (await api.createConversation()).id;
    } catch (e) {
      setError((e as Error).message);
      return "";
    }
    const now = new Date().toISOString();
    const replyId = `pending-${Date.now()}`;
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: "user", content, created_at: now }, { id: replyId, role: "assistant", content: "", created_at: now }]);
    setStreaming(true);
    abort.current = new AbortController();
    let full = "";
    try {
      await streamMessage(convoId, content, {
        onSources: (s) => setSources((all) => ({ ...all, [replyId]: s })),
        onDelta: (t) => {
          full += t;
          setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, content: x.content + t } : x)));
        },
        onSuggestions: setSuggestions,
        onError: (msg) => setError(msg),
      }, abort.current.signal);
      if ((opts.speakReply ?? voiceReplies) && full) speak(full);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      setStreaming(false);
      setMessages((m) => m.filter((x) => !(x.id === replyId && !x.content)));
      notifyConversationsChanged();
      textarea.current?.focus();
      if (isNew) {
        skipLoad.current = true;
        navigate(`/app/c/${convoId}`, { replace: true });
      }
    }
    return full;
  };

  const submit = (e: FormEvent) => { e.preventDefault(); send(input); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  // Tap the mic, speak, and the question is sent when you stop talking; the reply is read aloud.
  const mic = useListen({
    onText: setInput,
    onDone: (text) => { if (text) send(text, { speakReply: true }); },
  });

  const first = user?.is_guest ? "there" : user?.name.split(" ")[0];
  const waiting = streaming && messages[messages.length - 1]?.content === "";

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-ink-50/60">
      {/* Chat header, like a messenger contact */}
      <div className="flex items-center gap-3 border-b border-ink-100 bg-white px-5 py-3">
        <BotAvatar className="size-10" />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-ink-900">Cadence</p>
          <p className={`text-xs ${streaming ? "text-brand-600" : "text-ink-400"}`}>{streaming ? "typing…" : "Online · your GLP-1 companion"}</p>
        </div>
        {mode === "demo" && (
          <span className="group relative hidden items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 sm:inline-flex">
            <Info className="size-3.5" /> Demo answers
            <span className="pointer-events-none absolute right-0 top-8 z-10 hidden w-64 rounded-xl bg-ink-900 p-3 text-left font-normal text-white shadow-xl group-hover:block">
              Replies come from Cadence's built-in guide. Add a Claude API key to the backend for full, personal conversations.
            </span>
          </span>
        )}
        {canListen && (
          <button onClick={() => { stopSpeaking(); setTalkMode(true); }} className="inline-flex items-center gap-1.5 rounded-xl bg-ink-900 px-3 py-2 text-sm font-semibold text-white hover:bg-ink-700" title="Talk with Cadence hands-free">
            <AudioLines className="size-4" /> <span className="hidden sm:inline">Talk</span>
          </button>
        )}
        <Link to="/app/call" className="grid size-10 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 hover:text-ink-900" title="Start a video call"><Phone className="size-5" /></Link>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-3 px-4 py-6 sm:px-6">
          <p className="pb-2 text-center text-xs font-medium text-ink-400">Cadence gives information and support, not medical advice.</p>
          {/* Greeting, always first */}
          <Bubble from="bot" avatar={false}>Hi {first}! I'm <strong className="font-semibold text-ink-900">Cadence</strong>.</Bubble>
          <Bubble from="bot" time={messages.length ? undefined : clock()}>How are you feeling today? Ask me about side effects, food, dose steps, or anything on your mind.</Bubble>

          {messages.map((m, i) => {
            const bot = m.role === "assistant";
            const nextSame = messages[i + 1]?.role === m.role;
            if (bot && !m.content) return null;
            return (
              <div key={m.id} className="space-y-2">
                <Bubble from={bot ? "bot" : "user"} avatar={!nextSame} time={nextSame ? undefined : clock(m.created_at)}>
                  {bot ? <RichText text={m.content} /> : <p className="whitespace-pre-wrap">{m.content}</p>}
                </Bubble>
                {bot && !(streaming && i === messages.length - 1) && (
                  <div className="flex gap-3 pl-11">
                    <button onClick={() => speak(m.content)} className="inline-flex items-center gap-1 text-xs font-medium text-ink-400 hover:text-ink-700"><Volume2 className="size-3.5" /> Listen</button>
                  </div>
                )}
                {sources[String(m.id)]?.length ? <Sources items={sources[String(m.id)]} /> : null}
              </div>
            );
          })}
          {waiting && <Bubble from="bot"><TypingDots /></Bubble>}
          {!streaming && <div className="pt-1"><QuickReplies items={suggestions} onPick={send} /></div>}
          <div ref={bottom} />
        </div>
      </div>

      {talkMode && <VoiceMode ask={(t) => send(t, { speakReply: false })} onClose={() => setTalkMode(false)} />}

      <div className="border-t border-ink-100 bg-white px-4 pb-4 pt-3">
        <form onSubmit={submit} className="mx-auto max-w-3xl">
          {(error || mic.error) && <p className="mb-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error ?? mic.error}</p>}
          <div className="flex items-end gap-2 rounded-2xl bg-ink-50 p-2 ring-1 ring-ink-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-500">
            {mic.supported && <MicButton listening={mic.listening} onClick={mic.listening ? mic.stop : mic.start} />}
            <textarea ref={textarea} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
              placeholder={mic.listening ? "Listening… speak now" : "Message Cadence…"} maxLength={8000}
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] outline-none placeholder:text-ink-400"
              onInput={(e) => { const t = e.currentTarget; t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; }} />
            <button type="button" onClick={() => { setVoiceReplies(!voiceReplies); stopSpeaking(); }} title={voiceReplies ? "Voice replies on" : "Voice replies off"}
              className="grid size-10 shrink-0 place-items-center rounded-xl text-ink-500 hover:bg-ink-100">
              {voiceReplies ? <Volume2 className="size-5 text-brand-600" /> : <VolumeX className="size-5" />}
            </button>
            {streaming ? (
              <button type="button" onClick={() => abort.current?.abort()} className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink-900 text-white" title="Stop">
                <Square className="size-4" />
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink-900 text-white transition hover:bg-ink-700 disabled:bg-ink-200" aria-label="Send">
                <ArrowUp className="size-5" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
