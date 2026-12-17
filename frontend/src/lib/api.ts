// Thin client for the FastAPI backend (proxied at /api in development).

const TOKEN_KEY = "cadence.token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export type User = { id: number; name: string; email: string; onboarded: boolean; is_guest: boolean };
export type Profile = {
  medication: string | null;
  dose: string | null;
  started_on: string | null;
  goals: string[];
  concerns: string[];
  tone: "warm" | "direct" | "detailed";
  completed?: boolean;
};
export type Conversation = { id: number; title: string; updated_at: string };
export type ChatMessage = { id: number | string; role: "user" | "assistant"; content: string; created_at?: string };
export type Source = { subreddit: string; date: string; url: string; excerpt: string };
export type IceConfig = { iceServers: RTCIceServer[]; ttl: number };

function errorMessage(body: unknown, status: number): string {
  const detail = (body as { detail?: unknown })?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg).replace(/^Value error, /, "");
  return status >= 500 ? "Something went wrong on our side. Please try again." : `Request failed (${status})`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, errorMessage(body, res.status));
  return body as T;
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  signUp: (name: string, email: string, password: string) =>
    request<{ token: string; user: User }>("/api/auth/signup", { method: "POST", body: json({ name, email, password }) }),
  signIn: (email: string, password: string) =>
    request<{ token: string; user: User }>("/api/auth/signin", { method: "POST", body: json({ email, password }) }),
  me: () => request<User>("/api/auth/me"),
  guest: () => request<{ token: string; user: User }>("/api/auth/guest", { method: "POST" }),
  claim: (name: string, email: string, password: string) =>
    request<{ token: string; user: User }>("/api/auth/claim", { method: "POST", body: json({ name, email, password }) }),

  getProfile: () => request<Profile | null>("/api/onboarding"),
  saveProfile: (p: Profile) => request<Profile>("/api/onboarding", { method: "PUT", body: json(p) }),

  conversations: () => request<Conversation[]>("/api/conversations"),
  createConversation: () => request<Conversation>("/api/conversations", { method: "POST" }),
  conversation: (id: number) => request<Conversation & { messages: ChatMessage[] }>(`/api/conversations/${id}`),
  deleteConversation: (id: number) => request<void>(`/api/conversations/${id}`, { method: "DELETE" }),

  health: () => request<{ status: string; assistant: "claude" | "demo" }>("/api/health"),

  iceServers: () => request<IceConfig>("/api/rtc/ice-servers"),
  createRoom: () => request<{ room_id: string }>("/api/rtc/rooms", { method: "POST" }),
};

export type StreamHandlers = {
  onSources?: (s: Source[]) => void;
  onDelta: (text: string) => void;
  onSuggestions?: (items: string[]) => void;
  onError?: (message: string) => void;
};

/** Read a server-sent-events reply (sent over a POST) and dispatch its events. */
async function readEvents(res: Response, h: StreamHandlers) {
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, errorMessage(body, res.status));
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    let idx;
    while ((idx = buffer.indexOf("\n\n")) >= 0) {
      const chunk = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const line = chunk.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      const ev = JSON.parse(line.slice(6));
      if (ev.type === "delta") h.onDelta(ev.text);
      else if (ev.type === "sources") h.onSources?.(ev.items);
      else if (ev.type === "suggestions") h.onSuggestions?.(ev.items);
      else if (ev.type === "error") h.onError?.(ev.message);
    }
  }
}

/** Send a message and read the reply as it streams. */
export async function streamMessage(conversationId: number, content: string, h: StreamHandlers, signal?: AbortSignal) {
  const res = await fetch(`/api/conversations/${conversationId}/messages`, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenStore.get() ?? ""}` },
    body: json({ content }),
  });
  await readEvents(res, h);
}

/** The public "try it" chat on the website (no account; demo answers only). */
export async function streamDemo(content: string, h: StreamHandlers, signal?: AbortSignal) {
  const res = await fetch("/api/demo/chat", {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json" },
    body: json({ content }),
  });
  await readEvents(res, h);
}
