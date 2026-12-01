// Plan & billing (frontend only for now; shows the plan chosen at checkout, stored locally).
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, CreditCard, FileText, Info } from "lucide-react";
import { Alert, ButtonLink } from "../../components/ui";
import { chosenPlan, PLANS, planById, price } from "../../lib/plans";

export default function Billing() {
  const chosen = chosenPlan.get();
  const current = planById(chosen?.plan) ?? PLANS[0];
  const cycle = chosen?.cycle ?? "monthly";

  return (
    <div className="flex-1 overflow-y-auto bg-ink-50">
      <div className="mx-auto max-w-4xl px-5 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Plan & billing</h1>
        <p className="mt-2 text-ink-500">Manage your subscription, payment method and invoices.</p>
        <div className="mt-6"><Alert tone="info"><span className="flex gap-2"><Info className="mt-0.5 size-4 shrink-0" />Payments aren't connected yet. You're using every feature of your chosen plan for free during the preview.</span></Alert></div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section className="rounded-3xl bg-white p-6 ring-1 ring-ink-100 lg:col-span-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-ink-400">Current plan</p>
                <p className="mt-1 text-2xl font-extrabold text-ink-900">{current.name}{chosen && current.id !== "free" && <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-0.5 align-middle text-xs font-bold text-amber-700">Preview</span>}</p>
                <p className="mt-1 text-sm text-ink-500">
                  {current.monthly === 0 ? "Free forever" : `$${price(current, cycle)}/month, billed ${cycle}`}
                </p>
              </div>
              {current.id !== "care" && <ButtonLink to="/pricing">Upgrade <ArrowUpRight className="size-4" /></ButtonLink>}
            </div>
            <ul className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
              {current.features.map((f) => <li key={f} className="flex gap-2 text-ink-600"><Check className="size-4 shrink-0 text-brand-600" />{f}</li>)}
            </ul>
          </section>

          <section className="rounded-3xl bg-white p-6 ring-1 ring-ink-100">
            <p className="text-sm font-semibold text-ink-400">Payment method</p>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-ink-50 p-4 text-sm text-ink-500">
              <CreditCard className="size-5" /> No card on file
            </div>
            <button disabled className="mt-4 w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-ink-400 ring-1 ring-ink-200">Add payment method (soon)</button>
          </section>
        </div>

        <section className="mt-6 rounded-3xl bg-white p-6 ring-1 ring-ink-100">
          <p className="text-sm font-semibold text-ink-400">Invoices</p>
          <div className="mt-6 flex flex-col items-center py-8 text-center">
            <FileText className="size-10 text-ink-300" />
            <p className="mt-3 font-semibold text-ink-700">No invoices yet</p>
            <p className="mt-1 text-sm text-ink-500">Invoices will appear here once billing goes live.</p>
          </div>
        </section>

        <p className="mt-8 text-center text-sm text-ink-400">
          Questions about plans? See the <Link to="/pricing" className="font-medium text-brand-700 hover:underline">pricing page</Link>.
        </p>
      </div>
    </div>
  );
}
