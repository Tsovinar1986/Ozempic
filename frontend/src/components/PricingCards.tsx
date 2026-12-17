import { useState } from "react";
import { Check } from "lucide-react";
import { PLANS, price, type Cycle } from "../lib/plans";
import { ButtonLink } from "./ui";

export function CycleToggle({ cycle, onChange }: { cycle: Cycle; onChange: (c: Cycle) => void }) {
  return (
    <div className="inline-flex items-center rounded-full bg-ink-100 p-1 text-sm font-semibold">
      {(["monthly", "yearly"] as const).map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`rounded-full px-4 py-1.5 transition ${cycle === c ? "bg-white text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-800"}`}
        >
          {c === "monthly" ? "Monthly" : "Yearly"}
          {c === "yearly" && <span className="ml-1.5 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-700">Save 25%</span>}
        </button>
      ))}
    </div>
  );
}

export function PricingCards() {
  const [cycle, setCycle] = useState<Cycle>("yearly");
  return (
    <div>
      <div className="flex justify-center"><CycleToggle cycle={cycle} onChange={setCycle} /></div>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.id}
            className={`relative flex flex-col rounded-3xl p-8 ${
              p.highlight ? "bg-ink-950 text-white shadow-2xl shadow-indigo-900/30 ring-1 ring-white/10 lg:-my-4 lg:py-12" : "bg-white ring-1 ring-ink-200"
            }`}
          >
            {p.highlight && (
              <span className="absolute -top-3 left-8 rounded-full bg-gradient-to-r from-brand-400 to-indigo-400 px-3 py-1 text-xs font-bold text-ink-950">Most popular</span>
            )}
            <h3 className="text-lg font-bold">{p.name}</h3>
            <p className={`mt-1 text-sm ${p.highlight ? "text-white/60" : "text-ink-500"}`}>{p.tagline}</p>
            <p className="mt-6 flex items-baseline gap-1">
              <span className="text-5xl font-extrabold tracking-tight">${price(p, cycle)}</span>
              <span className={p.highlight ? "text-white/60" : "text-ink-500"}>/month</span>
            </p>
            <p className={`mt-1 h-5 text-xs ${p.highlight ? "text-white/50" : "text-ink-400"}`}>
              {p.monthly > 0 && (cycle === "yearly" ? `$${p.yearly * 12} billed yearly` : "billed monthly")}
            </p>
            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check className={`size-5 shrink-0 ${p.highlight ? "text-brand-400" : "text-brand-600"}`} />
                  <span className={p.highlight ? "text-white/85" : "text-ink-600"}>{f}</span>
                </li>
              ))}
            </ul>
            <ButtonLink
              to={p.id === "free" ? "/signup" : `/checkout/${p.id}?cycle=${cycle}`}
              variant={p.highlight ? "light" : p.id === "free" ? "secondary" : "primary"}
              className="mt-8 py-3"
            >
              {p.id === "free" ? "Start for free" : `Choose ${p.name}`}
            </ButtonLink>
          </div>
        ))}
      </div>
    </div>
  );
}
