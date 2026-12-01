// Talking to Cadence with the browser's own speech features (Safari, Edge and Chrome):
// speech recognition turns your voice into text, speech synthesis reads replies aloud.
import { useCallback, useEffect, useRef, useState } from "react";

type Result = { 0: { transcript: string }; isFinal: boolean };
type Recognition = {
  start(): void; stop(): void; abort(): void;
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;

export const canListen = !!Ctor;
export const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

const clean = (text: string) =>
  text.replace(/\*\*/g, "").replace(/^\s*[-*•]\s+/gm, "").replace(/[#_`>]/g, "").replace(/\(r\/\w+\)/g, "");

/** Read text aloud; resolves when finished (or immediately if unsupported). */
export function speak(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (!canSpeak || !text.trim()) return resolve();
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean(text));
    u.rate = 1.03;
    u.lang = navigator.language || "en-US";
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export const stopSpeaking = () => canSpeak && window.speechSynthesis.cancel();

/**
 * Listen for one utterance. `onText` gets the live transcript while you speak; `onDone` gets
 * the final text when you stop talking (empty if nothing was heard).
 */
export function useListen({ onText, onDone }: { onText?: (t: string) => void; onDone?: (t: string) => void } = {}) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const handlers = useRef({ onText, onDone });
  handlers.current = { onText, onDone };

  const start = useCallback(() => {
    if (!Ctor || rec.current) return;
    stopSpeaking();
    setError(null);
    const r = new Ctor();
    r.lang = navigator.language || "en-US";
    r.interimResults = true;
    r.continuous = false;
    let text = "";
    r.onresult = (e) => {
      text = Array.from(e.results, (res) => res[0].transcript).join("");
      handlers.current.onText?.(text);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed")
        setError("Microphone access is blocked. Allow it in your browser's site settings.");
      else if (e.error !== "no-speech" && e.error !== "aborted") setError("Couldn't hear that. Please try again.");
    };
    r.onend = () => {
      rec.current = null;
      setListening(false);
      handlers.current.onDone?.(text.trim());
    };
    rec.current = r;
    setListening(true);
    r.start();
  }, []);

  const stop = useCallback(() => rec.current?.stop(), []);
  const cancel = useCallback(() => {
    if (!rec.current) return;
    rec.current.onend = null;
    rec.current.abort();
    rec.current = null;
    setListening(false);
  }, []);

  useEffect(() => () => { rec.current?.abort(); }, []);
  return { listening, error, start, stop, cancel, supported: canListen };
}
