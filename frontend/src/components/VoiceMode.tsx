import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { LogoMark } from "./Logo";
import { speak, stopSpeaking, useListen } from "../lib/speech";

type Phase = "listening" | "thinking" | "speaking" | "paused";

/**
 * Hands-free conversation: listen → send → read the reply aloud → listen again.
 * `ask` sends the text and resolves with the full reply.
 */
export function VoiceMode({ ask, onClose }: { ask: (text: string) => Promise<string>; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>("listening");
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState("");
  const alive = useRef(true);

  const mic = useListen({
    onText: setHeard,
    onDone: async (text) => {
      if (!alive.current) return;
      if (!text) return setPhase("paused");
      setPhase("thinking");
      setReply("");
      const answer = await ask(text).catch(() => "Sorry, something went wrong. Please try again.");
      if (!alive.current) return;
      setReply(answer);
      setPhase("speaking");
      await speak(answer);
      if (!alive.current) return;
      setHeard("");
      setPhase("listening");
      mic.start();
    },
  });

  useEffect(() => {
    alive.current = true;
    mic.start();
    return () => { alive.current = false; mic.cancel(); stopSpeaking(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tap = () => {
    if (phase === "listening") mic.stop();
    else if (phase === "speaking") { stopSpeaking(); }
    else if (phase === "paused") { setHeard(""); setPhase("listening"); mic.start(); }
  };

  const label = { listening: "Listening… speak now", thinking: "Thinking…", speaking: "Cadence is speaking — tap to interrupt", paused: "Tap the circle to talk" }[phase];
  const ring = { listening: "from-rose-400 to-fuchsia-500", thinking: "from-amber-300 to-orange-500", speaking: "from-brand-400 to-indigo-500", paused: "from-ink-500 to-ink-700" }[phase];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-ink-950/95 p-8 text-white backdrop-blur-lg">
      <div className="flex w-full max-w-2xl items-center justify-between">
        <span className="flex items-center gap-2 font-bold"><LogoMark className="size-7" /> Talk mode</span>
        <button onClick={onClose} className="rounded-full bg-white/10 p-2.5 hover:bg-white/20" aria-label="End talk mode"><X className="size-5" /></button>
      </div>

      <button onClick={tap} className="relative grid size-56 place-items-center" aria-label={label}>
        <span className={`absolute inset-0 rounded-full bg-gradient-to-br ${ring} opacity-30 blur-2xl ${phase === "paused" ? "" : "animate-pulse"}`} />
        {phase !== "paused" && <span className={`absolute inset-6 animate-ping rounded-full bg-gradient-to-br ${ring} opacity-20`} />}
        <span className={`relative grid size-40 place-items-center rounded-full bg-gradient-to-br ${ring} shadow-2xl ${phase === "speaking" || phase === "listening" ? "animate-float" : ""}`}>
          <LogoMark className="size-16 drop-shadow-lg" />
        </span>
      </button>

      <div className="w-full max-w-2xl space-y-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-white/50">{label}</p>
        {heard && <p className="text-xl font-semibold">“{heard}”</p>}
        {reply && phase !== "listening" && <p className="mx-auto max-h-40 max-w-xl overflow-y-auto text-white/70">{reply.replace(/\*\*/g, "")}</p>}
        {mic.error && <p className="text-sm text-rose-300">{mic.error}</p>}
        <p className="text-xs text-white/40">Everything you say is also saved in the chat. Cadence isn't a doctor.</p>
      </div>
    </div>
  );
}
