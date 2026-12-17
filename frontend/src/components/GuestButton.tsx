import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound } from "lucide-react";
import { useAuth } from "../lib/auth";
import { Button, Spinner } from "./ui";

/** "Continue as guest": use Cadence right away; the account can be saved later. */
export function GuestButton({ next, className = "" }: { next?: string | null; className?: string }) {
  const { continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      await continueAsGuest();
      navigate(`/onboarding${next ? `?next=${encodeURIComponent(next)}` : ""}`, { replace: true });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <div className={className}>
      <div className="my-6 flex items-center gap-4 text-xs font-medium uppercase tracking-wider text-ink-400">
        <span className="h-px flex-1 bg-ink-200" />or<span className="h-px flex-1 bg-ink-200" />
      </div>
      <Button type="button" variant="secondary" onClick={go} disabled={busy} className="w-full py-3">
        {busy ? <Spinner /> : <UserRound className="size-4" />} Continue as guest
      </Button>
      <p className="mt-2 text-center text-xs text-ink-400">No email needed. Save your account any time to keep your chats.</p>
      {error && <p className="mt-2 text-center text-xs text-rose-600">{error}</p>}
    </div>
  );
}
