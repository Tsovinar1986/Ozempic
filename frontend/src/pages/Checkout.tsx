// Checkout UI only. Payments are not connected yet: nothing is charged and card details never
// leave the browser (the form is cleared after submit). When billing is built, replace the
// card fields with the payment provider's hosted fields (e.g. Stripe Payment Element) so raw
// card numbers never touch our servers, and create the subscription on the backend.
import { useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, CreditCard, Info, Lock, ShieldCheck } from "lucide-react";
import { Logo } from "../components/Logo";
import { CycleToggle } from "../components/PricingCards";
import { Alert, Button, Field, Input, Spinner } from "../components/ui";
import { useAuth } from "../lib/auth";
import { chosenPlan, planById, price, type Cycle } from "../lib/plans";

const digits = (s: string) => s.replace(/\D/g, "");

function brand(num: string): string | null {
  const n = digits(num);
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "Amex";
  if (/^6(011|5)/.test(n)) return "Discover";
  return null;
}

function luhn(num: string) {
  const n = digits(num);
  if (n.length < 13 || n.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}

function formatCard(v: string) {
  const n = digits(v).slice(0, 19);
  return brand(n) === "Amex" ? n.replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" ")) : n.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(v: string) {
  const n = digits(v).slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)} / ${n.slice(2)}` : n;
}

function expiryValid(v: string) {
  const [m, y] = [Number(digits(v).slice(0, 2)), Number(digits(v).slice(2, 4))];
  if (!m || m > 12 || digits(v).length !== 4) return false;
  const now = new Date();
  const yy = now.getFullYear() % 100;
  return y > yy || (y === yy && m >= now.getMonth() + 1);
}

const COUNTRIES = ["United States", "Canada", "United Kingdom", "Netherlands", "Germany", "France", "Armenia", "Australia", "Other"];

export default function Checkout() {
  const { plan: planId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const plan = planById(planId);
  const [cycle, setCycle] = useState<Cycle>(params.get("cycle") === "monthly" ? "monthly" : "yearly");
  const [form, setForm] = useState({ name: user?.name ?? "", card: "", expiry: "", cvc: "", country: "United States", postal: "" });
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [promo, setPromo] = useState("");

  const errors = useMemo(() => {
    const cvcLen = brand(form.card) === "Amex" ? 4 : 3;
    return {
      name: form.name.trim() ? "" : "Enter the name on the card",
      card: luhn(form.card) ? "" : "Enter a valid card number",
      expiry: expiryValid(form.expiry) ? "" : "Enter a valid expiry date",
      cvc: digits(form.cvc).length === cvcLen ? "" : `Enter the ${cvcLen}-digit security code`,
      postal: form.postal.trim().length >= 3 ? "" : "Enter your postal code",
    };
  }, [form]);
  const valid = Object.values(errors).every((e) => !e);

  if (!plan || plan.id === "free") return <Navigate to="/pricing" replace />;
  if (user?.is_guest) {
    return (
      <div className="grid min-h-screen place-items-center bg-gradient-to-b from-ink-50 to-white p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-10 text-center shadow-xl shadow-ink-900/5 ring-1 ring-ink-100">
          <h1 className="text-2xl font-extrabold text-ink-900">Save your account first</h1>
          <p className="mt-3 text-ink-500">You're using Cadence as a guest. Add your email so your {plan.name} plan belongs to you.</p>
          <Button onClick={() => navigate(`/signup?next=${encodeURIComponent(`/checkout/${plan.id}?cycle=${cycle}`)}`)} className="mt-8 w-full py-3">Save account & continue</Button>
        </div>
      </div>
    );
  }

  const monthly = price(plan, cycle);
  const subtotal = cycle === "yearly" ? monthly * 12 : monthly;
  const saved = cycle === "yearly" ? (plan.monthly - plan.yearly) * 12 : 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 900));
    chosenPlan.set(plan.id, cycle);
    setForm((f) => ({ ...f, card: "", expiry: "", cvc: "" })); // don't keep card details around
    setBusy(false);
    setDone(true);
  };

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    const v = e.target.value;
    setForm((f) => ({ ...f, [k]: k === "card" ? formatCard(v) : k === "expiry" ? formatExpiry(v) : k === "cvc" ? digits(v).slice(0, 4) : v }));
  };
  const err = (k: keyof typeof errors) => (touched ? errors[k] : "");

  if (done) {
    return (
      <div className="grid min-h-screen place-items-center bg-gradient-to-b from-ink-50 to-white p-6">
        <div className="w-full max-w-md animate-fade-up rounded-3xl bg-white p-10 text-center shadow-xl shadow-ink-900/5 ring-1 ring-ink-100">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-brand-100 text-brand-600"><Check className="size-8" /></div>
          <h1 className="mt-6 text-2xl font-extrabold text-ink-900">You've chosen {plan.name}</h1>
          <p className="mt-3 text-ink-500">
            Payments aren't switched on yet, so <strong className="text-ink-700">nothing was charged</strong>. We've saved your choice and
            you'll be asked to confirm before any payment is taken.
          </p>
          <div className="mt-8 grid gap-3">
            <Button onClick={() => navigate("/app")} className="py-3">Go to Cadence</Button>
            <Button variant="secondary" onClick={() => navigate("/app/billing")}>View plan & billing</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50 lg:grid lg:grid-cols-[1fr_28rem]">
      <main className="px-5 py-8 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center justify-between">
            <Logo />
            <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"><ArrowLeft className="size-4" /> Plans</Link>
          </div>
          <h1 className="mt-10 text-3xl font-extrabold tracking-tight text-ink-900">Checkout</h1>
          <p className="mt-2 text-ink-500">Upgrade to {plan.name} and get more out of Cadence.</p>

          <div className="mt-6"><Alert tone="info"><span className="flex gap-2"><Info className="mt-0.5 size-4 shrink-0" />Preview: payments aren't connected yet. You won't be charged and card details aren't sent anywhere.</span></Alert></div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <button type="button" disabled className="flex h-12 items-center justify-center gap-2 rounded-xl bg-black text-sm font-semibold text-white opacity-60">Apple Pay</button>
            <button type="button" disabled className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-ink-900 opacity-60 ring-1 ring-ink-200">Google Pay</button>
          </div>
          <p className="mt-2 text-center text-xs text-ink-400">Wallets coming soon</p>
          <div className="my-6 flex items-center gap-4 text-xs font-medium uppercase tracking-wider text-ink-400"><span className="h-px flex-1 bg-ink-200" />or pay with card<span className="h-px flex-1 bg-ink-200" /></div>

          <form onSubmit={submit} noValidate className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink-100 sm:p-8">
            <Field label="Name on card" error={err("name")}>
              <Input autoComplete="cc-name" value={form.name} onChange={set("name")} invalid={!!err("name")} />
            </Field>
            <Field label="Card number" error={err("card")} hint={brand(form.card) && <span className="text-xs font-semibold text-ink-500">{brand(form.card)}</span>}>
              <div className="relative">
                <Input inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" value={form.card} onChange={set("card")} invalid={!!err("card")} className="pl-11" />
                <CreditCard className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-400" />
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Expiry" error={err("expiry")}>
                <Input inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" value={form.expiry} onChange={set("expiry")} invalid={!!err("expiry")} />
              </Field>
              <Field label="Security code" error={err("cvc")}>
                <Input inputMode="numeric" autoComplete="cc-csc" placeholder="CVC" value={form.cvc} onChange={set("cvc")} invalid={!!err("cvc")} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Country">
                <select value={form.country} onChange={set("country")} className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100">
                  {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Postal code" error={err("postal")}>
                <Input autoComplete="postal-code" value={form.postal} onChange={set("postal")} invalid={!!err("postal")} />
              </Field>
            </div>
            <Button type="submit" disabled={busy} className="w-full py-3.5 text-base">
              {busy ? <Spinner /> : <Lock className="size-4" />} {busy ? "Processing…" : `Subscribe · $${subtotal}${cycle === "yearly" ? "/year" : "/month"}`}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-ink-400"><ShieldCheck className="size-4" /> Cancel anytime. Secure payments via our payment partner once live.</p>
          </form>
        </div>
      </main>

      <aside className="border-t border-ink-100 bg-white px-5 py-8 sm:px-10 lg:border-l lg:border-t-0 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-md lg:sticky lg:top-24">
          <p className="text-sm font-semibold uppercase tracking-wider text-ink-400">Order summary</p>
          <div className="mt-4 rounded-3xl bg-ink-950 p-6 text-white">
            <p className="text-sm text-white/60">Cadence</p>
            <p className="text-2xl font-extrabold">{plan.name}</p>
            <p className="mt-1 text-sm text-white/60">{plan.tagline}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {plan.features.map((f) => <li key={f} className="flex gap-2"><Check className="size-4 shrink-0 text-brand-400" /><span className="text-white/80">{f}</span></li>)}
            </ul>
          </div>
          <div className="mt-6 flex justify-center"><CycleToggle cycle={cycle} onChange={setCycle} /></div>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between text-ink-600"><dt>{plan.name} · ${monthly}/mo × {cycle === "yearly" ? 12 : 1}</dt><dd>${subtotal}</dd></div>
            {saved > 0 && <div className="flex justify-between text-brand-700"><dt>Yearly savings</dt><dd>−${saved} included</dd></div>}
            <div className="flex justify-between text-ink-600"><dt>Tax</dt><dd>Calculated at payment</dd></div>
            <div className="flex gap-2 pt-2">
              <Input placeholder="Promo code" value={promo} onChange={(e) => setPromo(e.target.value)} />
              <Button variant="secondary" type="button" disabled={!promo.trim()}>Apply</Button>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-4 text-base font-bold text-ink-900"><dt>Due today</dt><dd>${subtotal}</dd></div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
