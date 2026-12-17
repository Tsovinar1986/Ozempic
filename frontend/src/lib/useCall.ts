import { useCallback, useEffect, useRef, useState } from "react";
import { api, tokenStore } from "./api";

export type CallStatus = "idle" | "preparing" | "waiting" | "connecting" | "connected" | "reconnecting" | "ended" | "full" | "error";
type Peer = { id: string; name: string };

/**
 * 1:1 WebRTC call. Signaling goes over the backend WebSocket (/api/rtc/ws/<room>); media goes
 * peer-to-peer, or through TURN when configured. The peer that joins second makes the offer,
 * so there is never glare. ICE restarts are attempted when the connection drops.
 */
export function useCall(roomId: string | undefined) {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [remotePeer, setRemotePeer] = useState<Peer | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [remoteMedia, setRemoteMedia] = useState({ mic: true, cam: true });

  const ws = useRef<WebSocket | null>(null);
  const pc = useRef<RTCPeerConnection | null>(null);
  const local = useRef<MediaStream | null>(null);
  const ice = useRef<RTCIceServer[]>([]);
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

  const send = (msg: object) => ws.current?.readyState === WebSocket.OPEN && ws.current.send(JSON.stringify(msg));

  const closePeer = () => {
    pc.current?.close();
    pc.current = null;
    pendingCandidates.current = [];
    setRemoteStream(null);
  };

  const makePeer = useCallback(() => {
    closePeer();
    const conn = new RTCPeerConnection({ iceServers: ice.current });
    local.current?.getTracks().forEach((t) => conn.addTrack(t, local.current!));
    conn.onicecandidate = (e) => e.candidate && send({ type: "candidate", candidate: e.candidate.toJSON() });
    conn.ontrack = (e) => setRemoteStream(e.streams[0] ?? new MediaStream([e.track]));
    conn.onconnectionstatechange = () => {
      const s = conn.connectionState;
      if (s === "connected") setStatus("connected");
      else if (s === "disconnected") setStatus("reconnecting");
      else if (s === "failed") {
        setStatus("reconnecting");
        conn.restartIce();
      }
    };
    conn.onnegotiationneeded = async () => {
      // Only the offerer (marked below) renegotiates, e.g. after an ICE restart.
      if (!(conn as RTCPeerConnection & { isOfferer?: boolean }).isOfferer) return;
      await conn.setLocalDescription(await conn.createOffer());
      send({ type: "offer", sdp: conn.localDescription });
    };
    pc.current = conn;
    return conn;
  }, []);

  const flushCandidates = async () => {
    for (const c of pendingCandidates.current.splice(0)) await pc.current?.addIceCandidate(c).catch(() => {});
  };

  const start = useCallback(async () => {
    if (!roomId) return;
    setError(null);
    setStatus("preparing");
    try {
      const [cfg, stream] = await Promise.all([
        api.iceServers(),
        navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: { width: 1280, height: 720 } }),
      ]);
      ice.current = cfg.iceServers;
      local.current = stream;
      setLocalStream(stream);
    } catch (e) {
      setStatus("error");
      setError(e instanceof DOMException && e.name === "NotAllowedError"
        ? "Camera and microphone access was blocked. Allow it in your browser's site settings and try again."
        : "Couldn't start the call. Check your camera and microphone.");
      return;
    }

    const proto = location.protocol === "https:" ? "wss" : "ws";
    const socket = new WebSocket(`${proto}://${location.host}/api/rtc/ws/${roomId}?token=${encodeURIComponent(tokenStore.get() ?? "")}`);
    ws.current = socket;
    socket.onclose = () => setStatus((s) => (s === "ended" || s === "full" ? s : s === "connected" ? s : "error"));
    socket.onmessage = async (ev) => {
      const msg = JSON.parse(ev.data);
      switch (msg.type) {
        case "joined": {
          if (msg.peers.length === 0) return setStatus("waiting");
          // We joined second: we make the offer.
          setRemotePeer(msg.peers[0]);
          setStatus("connecting");
          const conn = makePeer() as RTCPeerConnection & { isOfferer?: boolean };
          conn.isOfferer = true;
          return; // onnegotiationneeded fires after addTrack and sends the offer
        }
        case "peer-joined":
          setRemotePeer(msg.peer);
          setStatus("connecting");
          makePeer();
          return;
        case "offer": {
          const conn = pc.current ?? makePeer();
          await conn.setRemoteDescription(msg.sdp);
          await flushCandidates();
          await conn.setLocalDescription(await conn.createAnswer());
          send({ type: "answer", sdp: conn.localDescription });
          return;
        }
        case "answer":
          await pc.current?.setRemoteDescription(msg.sdp);
          await flushCandidates();
          return;
        case "candidate":
          if (pc.current?.remoteDescription) await pc.current.addIceCandidate(msg.candidate).catch(() => {});
          else pendingCandidates.current.push(msg.candidate);
          return;
        case "media-state":
          setRemoteMedia({ mic: msg.mic, cam: msg.cam });
          return;
        case "peer-left":
        case "hangup":
          closePeer();
          setRemotePeer(null);
          setStatus("waiting");
          return;
        case "room-full":
          setStatus("full");
          return;
      }
    };
  }, [roomId, makePeer]);

  const hangUp = useCallback(() => {
    send({ type: "hangup" });
    ws.current?.close();
    ws.current = null;
    closePeer();
    local.current?.getTracks().forEach((t) => t.stop());
    local.current = null;
    setLocalStream(null);
    setRemotePeer(null);
    setStatus("ended");
  }, []);

  const toggle = (kind: "audio" | "video") => {
    const tracks = kind === "audio" ? local.current?.getAudioTracks() : local.current?.getVideoTracks();
    const on = !(tracks?.[0]?.enabled ?? false);
    tracks?.forEach((t) => (t.enabled = on));
    const mic = kind === "audio" ? on : micOn;
    const cam = kind === "video" ? on : camOn;
    setMicOn(mic);
    setCamOn(cam);
    send({ type: "media-state", mic, cam });
  };

  // Keep the signaling socket alive through proxies; clean up on unmount.
  useEffect(() => {
    const t = setInterval(() => send({ type: "ping" }), 25_000);
    return () => {
      clearInterval(t);
      ws.current?.close();
      pc.current?.close();
      local.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  return {
    status, error, remotePeer, localStream, remoteStream, micOn, camOn, remoteMedia,
    start, hangUp, toggleMic: () => toggle("audio"), toggleCam: () => toggle("video"),
  };
}
