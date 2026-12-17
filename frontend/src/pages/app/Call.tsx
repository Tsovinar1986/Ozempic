import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, Copy, Lock, Mic, MicOff, PhoneOff, Video, VideoOff, Wifi } from "lucide-react";
import { Alert, Button, Spinner } from "../../components/ui";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useCall, type CallStatus } from "../../lib/useCall";

function VideoTile({ stream, muted, mirrored, label, off }: { stream: MediaStream | null; muted?: boolean; mirrored?: boolean; label: string; off?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (ref.current) ref.current.srcObject = stream; }, [stream]);
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink-800">
      <video ref={ref} autoPlay playsInline muted={muted} className={`h-full w-full object-cover ${mirrored ? "-scale-x-100" : ""} ${off || !stream ? "invisible" : ""}`} />
      {(off || !stream) && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-indigo-500 text-2xl font-extrabold text-white">{label[0]?.toUpperCase()}</span>
        </div>
      )}
      <span className="absolute bottom-3 left-3 rounded-lg bg-black/40 px-2 py-1 text-xs font-medium text-white backdrop-blur">{label}</span>
    </div>
  );
}

const STATUS_TEXT: Record<CallStatus, string> = {
  idle: "Ready", preparing: "Starting camera…", waiting: "Waiting for the other person to join",
  connecting: "Connecting…", connected: "Connected", reconnecting: "Reconnecting…", ended: "Call ended",
  full: "This call already has two people", error: "Connection problem",
};

function Lobby() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const create = async () => {
    setBusy(true);
    try { navigate(`/app/call/${(await api.createRoom()).room_id}`); }
    catch (e) { setError((e as Error).message); setBusy(false); }
  };
  const join = () => {
    const room = code.trim().split("/").pop();
    if (room) navigate(`/app/call/${room}`);
  };
  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto bg-gradient-to-b from-ink-50 to-white p-6">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-brand-500 to-indigo-500 text-white shadow-xl shadow-brand-500/30"><Video className="size-8" /></div>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-ink-900">Video call</h1>
        <p className="mt-3 text-ink-500">Start a private call with your buddy, partner or coach. Share the link, and you're connected right in the browser.</p>
        {error && <div className="mt-6"><Alert>{error}</Alert></div>}
        <Button onClick={create} disabled={busy} className="mt-8 w-full py-3.5 text-base">{busy && <Spinner />} Start a new call</Button>
        <div className="my-6 flex items-center gap-4 text-xs font-medium uppercase tracking-wider text-ink-400"><span className="h-px flex-1 bg-ink-200" />or join one<span className="h-px flex-1 bg-ink-200" /></div>
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && join()} placeholder="Paste a call link or code"
            className="flex-1 rounded-xl border border-ink-200 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
          <Button variant="secondary" onClick={join} disabled={!code.trim()}>Join</Button>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 text-left text-sm">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-ink-100"><Lock className="size-5 text-brand-600" /><p className="mt-2 font-semibold text-ink-900">Encrypted</p><p className="text-ink-500">Audio and video are encrypted end-to-end.</p></div>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-ink-100"><Wifi className="size-5 text-brand-600" /><p className="mt-2 font-semibold text-ink-900">Direct</p><p className="text-ink-500">Media goes straight between you two.</p></div>
        </div>
      </div>
    </div>
  );
}

function Room({ roomId }: { roomId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const call = useCall(roomId);
  const [copied, setCopied] = useState(false);
  const link = `${location.origin}/app/call/${roomId}`;
  const inCall = !["idle", "ended", "full", "error"].includes(call.status);

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!inCall) {
    return (
      <div className="flex flex-1 items-center justify-center bg-ink-950 p-6 text-white">
        <div className="w-full max-w-md text-center">
          <h1 className="text-2xl font-extrabold">{call.status === "ended" ? "Call ended" : "Ready to join?"}</h1>
          <p className="mt-2 text-white/60">{call.status === "full" ? STATUS_TEXT.full : "Your camera and microphone will turn on when you join."}</p>
          {call.error && <div className="mt-6 text-left"><Alert>{call.error}</Alert></div>}
          <div className="mt-8 flex justify-center gap-3">
            <Button variant="light" onClick={call.start} className="px-6 py-3">{call.status === "ended" ? "Rejoin" : "Join call"}</Button>
            <Button variant="ghost" className="text-white/70 hover:bg-white/10 hover:text-white" onClick={() => navigate("/app/call")}>Back</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col bg-ink-950 text-white">
      <div className="flex items-center justify-between gap-4 px-5 py-3">
        <div className="flex items-center gap-2 text-sm">
          <span className={`size-2 rounded-full ${call.status === "connected" ? "bg-brand-400" : "animate-pulse bg-amber-400"}`} />
          {STATUS_TEXT[call.status]}
        </div>
        <button onClick={copy} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/15">
          {copied ? <Check className="size-4 text-brand-400" /> : <Copy className="size-4" />} {copied ? "Link copied" : "Copy invite link"}
        </button>
      </div>
      <div className="relative mx-4 flex-1 overflow-hidden rounded-3xl">
        {call.remotePeer ? (
          <VideoTile stream={call.remoteStream} label={call.remotePeer.name} off={!call.remoteMedia.cam} />
        ) : (
          <div className="grid h-full place-items-center bg-ink-900">
            <div className="max-w-sm text-center">
              <Spinner className="size-8 text-brand-400" />
              <p className="mt-4 font-semibold">Waiting for someone to join</p>
              <p className="mt-1 text-sm text-white/50">Send them the invite link. Only two people can be in a call.</p>
            </div>
          </div>
        )}
        <div className="absolute bottom-4 right-4 aspect-video w-40 overflow-hidden rounded-2xl ring-2 ring-white/20 sm:w-56">
          <VideoTile stream={call.localStream} muted mirrored label={`${user?.name ?? "You"} (you)`} off={!call.camOn} />
        </div>
        {call.remotePeer && !call.remoteMedia.mic && <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-lg bg-black/50 px-2 py-1 text-xs"><MicOff className="size-3.5" /> Muted</span>}
      </div>
      <div className="flex justify-center gap-3 py-5">
        <button onClick={call.toggleMic} className={`grid size-12 place-items-center rounded-full transition ${call.micOn ? "bg-white/10 hover:bg-white/20" : "bg-white text-ink-900"}`} title={call.micOn ? "Mute" : "Unmute"}>
          {call.micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
        </button>
        <button onClick={call.toggleCam} className={`grid size-12 place-items-center rounded-full transition ${call.camOn ? "bg-white/10 hover:bg-white/20" : "bg-white text-ink-900"}`} title={call.camOn ? "Turn camera off" : "Turn camera on"}>
          {call.camOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
        </button>
        <button onClick={call.hangUp} className="grid size-12 place-items-center rounded-full bg-rose-500 hover:bg-rose-400" title="Leave call"><PhoneOff className="size-5" /></button>
      </div>
    </div>
  );
}

export default function Call() {
  const { room } = useParams();
  return room ? <Room key={room} roomId={room} /> : <Lobby />;
}
