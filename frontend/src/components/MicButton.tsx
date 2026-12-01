import { Mic, Square } from "lucide-react";

/** Round mic button with a pulsing ring while listening. */
export function MicButton({ listening, onClick, className = "size-10", dark = false }: { listening: boolean; onClick: () => void; className?: string; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={listening ? "Stop listening" : "Talk"}
      aria-label={listening ? "Stop listening" : "Talk"}
      className={`relative grid shrink-0 place-items-center rounded-xl transition ${className} ${
        listening ? "bg-rose-500 text-white" : dark ? "text-white/70 hover:bg-white/10" : "text-ink-500 hover:bg-ink-100 hover:text-ink-900"
      }`}
    >
      {listening && <span className="absolute inset-0 animate-ping rounded-xl bg-rose-400 opacity-40" />}
      {listening ? <Square className="relative size-4" /> : <Mic className="size-5" />}
    </button>
  );
}
