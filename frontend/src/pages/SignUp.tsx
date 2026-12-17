import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { Alert, Button, Field, Input, Spinner } from "../components/ui";
import { useAuth } from "../lib/auth";
import { GuestButton } from "../components/GuestButton";

function strength(pw: string) {
  const checks = [pw.length >= 8, /[A-Z]/.test(pw) && /[a-z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw), pw.length >= 12];
  return checks.filter(Boolean).length;
}

export default function SignUp() {
  const { signUp, saveGuest, user } = useAuth();
  const isGuest = !!user?.is_guest; // a guest saving their account keeps chats and onboarding
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const score = useMemo(() => strength(password), [password]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    if (!agree) return setError("Please confirm you understand Cadence isn't medical advice.");
    setError(null);
    setBusy(true);
    try {
      const next = params.get("next");
      if (isGuest) {
        const saved = await saveGuest(name, email, password);
        navigate(saved.onboarded ? (next?.startsWith("/") ? next : "/app") : "/onboarding", { replace: true });
        return;
      }
      await signUp(name, email, password);
      navigate(`/onboarding${next ? `?next=${encodeURIComponent(next)}` : ""}`, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const colors = ["bg-ink-200", "bg-rose-400", "bg-amber-400", "bg-yellow-400", "bg-brand-400", "bg-brand-500"];

  return (
    <AuthLayout
      title={isGuest ? "Save your account" : "Create your account"}
      subtitle={isGuest ? "Keep your chats and answers. Add your name, email and a password." : <>Already have one? <Link to={`/signin${location.search}`} className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <Field label="Your name">
          <Input autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ana" />
        </Field>
        <Field label="Email">
          <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password">
          <Input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= score ? colors[score] : "bg-ink-100"}`} />)}
          </div>
        </Field>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-600">
          <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border ${agree ? "border-brand-500 bg-brand-500 text-white" : "border-ink-300"}`}>
            {agree && <Check className="size-3.5" />}
          </span>
          <input type="checkbox" className="sr-only" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          I understand Cadence gives information and support, not medical advice, and I'll talk to my doctor about my treatment.
        </label>
        <Button type="submit" disabled={busy} className="w-full py-3">{busy && <Spinner />} {isGuest ? "Save account" : "Create account"}</Button>
      </form>
      {!isGuest && <GuestButton next={params.get("next")} />}
    </AuthLayout>
  );
}
