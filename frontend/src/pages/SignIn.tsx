import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { Alert, Button, Field, Input, Spinner } from "../components/ui";
import { useAuth } from "../lib/auth";
import { GuestButton } from "../components/GuestButton";

export default function SignIn() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user = await signIn(email, password);
      const next = params.get("next");
      const dest = next?.startsWith("/") ? next : "/app";
      navigate(user.onboarded ? dest : `/onboarding?next=${encodeURIComponent(dest)}`, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle={<>New to Cadence? <Link to={`/signup${location.search}`} className="font-semibold text-brand-600 hover:text-brand-700">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <Field label="Email">
          <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password">
          <div className="relative">
            <Input type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="pr-11" />
            <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-3 text-ink-400 hover:text-ink-700" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <Button type="submit" disabled={busy} className="w-full py-3">{busy && <Spinner />} Sign in</Button>
      </form>
      <GuestButton next={params.get("next")} />
    </AuthLayout>
  );
}
