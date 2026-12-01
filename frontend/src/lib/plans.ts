export type Cycle = "monthly" | "yearly";
export type PlanId = "free" | "plus" | "care";

export type Plan = {
  id: PlanId;
  name: string;
  tagline: string;
  monthly: number; // USD per month when billed monthly
  yearly: number; // USD per month when billed yearly
  features: string[];
  highlight?: boolean;
};

// Placeholder prices until billing is connected.
export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    tagline: "Get to know Cadence",
    monthly: 0,
    yearly: 0,
    features: ["20 messages a day", "Answers grounded in real experiences", "Side-effect tips & food ideas", "Doctor-visit question lists"],
  },
  {
    id: "plus",
    name: "Plus",
    tagline: "Everyday support on your journey",
    monthly: 12,
    yearly: 9,
    highlight: true,
    features: ["Unlimited conversations", "Voice mode — talk instead of type", "Weekly check-in summaries", "Unlimited 1:1 video calls with your buddy", "Priority during busy hours"],
  },
  {
    id: "care",
    name: "Care",
    tagline: "For you and your care team",
    monthly: 29,
    yearly: 24,
    features: ["Everything in Plus", "Share summaries with your clinician", "Exportable symptom & dose reports", "Video calls with your coach", "Early access to new features"],
  },
];

export const planById = (id: string | undefined) => PLANS.find((p) => p.id === id);
export const price = (p: Plan, c: Cycle) => (c === "monthly" ? p.monthly : p.yearly);

const CHOSEN_KEY = "cadence.chosenPlan";
export const chosenPlan = {
  get: (): { plan: PlanId; cycle: Cycle } | null => JSON.parse(localStorage.getItem(CHOSEN_KEY) ?? "null"),
  set: (plan: PlanId, cycle: Cycle) => localStorage.setItem(CHOSEN_KEY, JSON.stringify({ plan, cycle })),
};
