import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { CreditCard, LogOut, Menu, MessageSquarePlus, PanelLeftClose, Save, Trash2, Video } from "lucide-react";
import { Logo } from "../../components/Logo";
import { api, type Conversation } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { CONVERSATIONS_CHANGED } from "../../lib/chatEvents";
import { chosenPlan, planById } from "../../lib/plans";

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [items, setItems] = useState<Conversation[]>([]);
  const [open, setOpen] = useState(false);
  const plan = planById(chosenPlan.get()?.plan) ?? planById("free")!;

  const load = useCallback(() => api.conversations().then(setItems).catch(() => {}), []);
  useEffect(() => {
    load();
    window.addEventListener(CONVERSATIONS_CHANGED, load);
    return () => window.removeEventListener(CONVERSATIONS_CHANGED, load);
  }, [load]);

  const remove = async (cid: number) => {
    if (!confirm("Delete this conversation? This can't be undone.")) return;
    await api.deleteConversation(cid);
    if (String(cid) === id) navigate("/app");
    load();
  };

  const navCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"}`;

  const sidebar = (
    <aside className="flex h-full w-72 flex-col bg-ink-950 p-4 text-white">
      <div className="flex items-center justify-between px-2 py-1">
        <Logo dark />
        <button className="text-white/50 hover:text-white lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><PanelLeftClose className="size-5" /></button>
      </div>
      <Link to="/app" onClick={() => setOpen(false)} className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 hover:bg-brand-50">
        <MessageSquarePlus className="size-4" /> New chat
      </Link>
      <nav className="mt-4 space-y-1">
        <NavLink to="/app/call" className={navCls} onClick={() => setOpen(false)}><Video className="size-4" /> Video call</NavLink>
        <NavLink to="/app/billing" className={navCls} onClick={() => setOpen(false)}><CreditCard className="size-4" /> Plan & billing</NavLink>
      </nav>
      <p className="mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-white/35">Conversations</p>
      <div className="mt-2 flex-1 space-y-0.5 overflow-y-auto">
        {items.length === 0 && <p className="px-3 py-2 text-sm text-white/40">Your chats will appear here.</p>}
        {items.map((c) => (
          <div key={c.id} className="group relative">
            <NavLink to={`/app/c/${c.id}`} onClick={() => setOpen(false)} className={({ isActive }) => `block truncate rounded-xl py-2 pl-3 pr-9 text-sm transition ${isActive ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"}`}>
              {c.title}
            </NavLink>
            <button onClick={() => remove(c.id)} className="absolute right-2 top-1/2 hidden -translate-y-1/2 text-white/40 hover:text-rose-400 group-hover:block" aria-label="Delete conversation">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
      {user?.is_guest && (
        <Link to="/signup" onClick={() => setOpen(false)} className="mt-4 block rounded-2xl bg-gradient-to-br from-brand-500/20 to-indigo-500/20 p-3 ring-1 ring-brand-400/30 hover:ring-brand-400/60">
          <p className="flex items-center gap-2 text-sm font-semibold"><Save className="size-4 text-brand-300" /> Save your account</p>
          <p className="mt-1 text-xs text-white/60">You're a guest. Add an email to keep your chats on any device.</p>
        </Link>
      )}
      <div className="mt-4 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-indigo-500 text-sm font-bold">{user?.name[0]?.toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-white/50">{user?.is_guest ? "Guest" : `${plan.name} plan`}</p>
          </div>
          <button onClick={() => {
            if (user?.is_guest && !confirm("You're a guest: signing out means you can't get back to these chats. Sign out anyway?")) return;
            signOut(); navigate("/");
          }} className="text-white/50 hover:text-white" aria-label="Sign out" title="Sign out"><LogOut className="size-4" /></button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-white">
      <div className="hidden lg:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72">{sidebar}</div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-ink-100 px-4 py-3 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
          <Logo />
        </div>
        <Outlet />
      </div>
    </div>
  );
}
