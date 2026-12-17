import { useState } from "react";
import {
  ArrowRight, BookHeart, CalendarCheck, ChevronDown, HeartHandshake, Lock, MessageCircleHeart,
  Mic, ShieldCheck, Sparkles, Stethoscope, Users, Video, Wifi,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ChatWidget } from "../components/ChatWidget";
import { ChatPreview } from "../components/ChatPreview";
import { PricingCards } from "../components/PricingCards";
import { ButtonLink } from "../components/ui";

const features = [
  { icon: Users, title: "Grounded in real experiences", text: "Answers draw on what thousands of people on Ozempic, Wegovy, Mounjaro and Zepbound have shared, so you know what others went through." },
  { icon: MessageCircleHeart, title: "Knows your plan", text: "Tell Cadence your medication, dose and goals once. Every answer is shaped around where you are in your journey." },
  { icon: Mic, title: "Talk, don't type", text: "Voice mode lets you ask a question out loud on a walk or while cooking, and hear the answer read back." },
  { icon: Stethoscope, title: "Ready for your doctor", text: "Turn your week into a clear list of questions and notes to bring to your next appointment." },
  { icon: CalendarCheck, title: "Weekly check-ins", text: "Spot patterns in side effects, appetite and energy as your dose changes, without keeping a spreadsheet." },
  { icon: ShieldCheck, title: "Safe by design", text: "Cadence never changes your dose and flags warning signs right away. Your conversations stay private to you." },
];

const steps = [
  { n: "01", title: "Create your account", text: "Sign up in under a minute with just your email." },
  { n: "02", title: "Share your starting point", text: "A short onboarding: medication, dose, start date, goals and what's on your mind." },
  { n: "03", title: "Ask anything, anytime", text: "Chat or talk with Cadence day or night, and hop on a video call with your buddy or coach." },
];

const faqs = [
  { q: "Is Cadence a medical service?", a: "No. Cadence gives information and support based on general knowledge and community experiences. It doesn't diagnose or change your treatment. Always follow your prescriber's advice, and call emergency services if you think you need urgent help." },
  { q: "Where do the community experiences come from?", a: "From public posts in GLP-1 communities on Reddit, such as r/Ozempic, r/Mounjaro and r/Zepbound. Cadence shows them as individual anecdotes and links back to the source." },
  { q: "Who can see my conversations?", a: "Only you. Conversations are tied to your account and are never shared with other users. Video calls go directly between the two people in the call." },
  { q: "How do video calls work?", a: "Create a call, share the private link with one person, and you're connected peer-to-peer in your browser. No app to install." },
  { q: "Can I cancel anytime?", a: "Yes. Paid plans can be cancelled whenever you like, and you keep access until the end of the billing period." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-ink-100 rounded-3xl bg-white ring-1 ring-ink-200">
      {faqs.map((f, i) => (
        <div key={f.q}>
          <button className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left font-semibold text-ink-900" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
            {f.q}
            <ChevronDown className={`size-5 shrink-0 text-ink-400 transition ${open === i ? "rotate-180" : ""}`} />
          </button>
          {open === i && <p className="-mt-1 px-6 pb-6 text-sm leading-7 text-ink-500">{f.a}</p>}
        </div>
      ))}
    </div>
  );
}

function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-600">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-lg leading-8 text-ink-500">{text}</p>}
    </div>
  );
}

export default function Landing() {
  return (
    <div>
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950 pt-16">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-600/30 via-indigo-600/30 to-fuchsia-600/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div className="animate-fade-up">
            <a href="#calls" className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-sm text-white/80 ring-1 ring-white/15 hover:bg-white/10">
              <span className="rounded-full bg-brand-500 px-2 py-0.5 text-xs font-bold text-ink-950">New</span>
              Video calls with your buddy <ArrowRight className="size-3.5" />
            </a>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Your GLP-1 journey,<br /><span className="text-gradient">with a friend who gets it.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/65">
              Cadence is an AI companion for Ozempic, Wegovy, Mounjaro and Zepbound. Ask about side effects, food, dose steps or plateaus,
              and get calm, personal answers shaped by thousands of real experiences.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <ButtonLink to="/signup" variant="light" className="px-6 py-3.5 text-base">
                Start free <ArrowRight className="size-4" />
              </ButtonLink>
              <a href="#chat" className="px-2 text-sm font-semibold text-white/80 hover:text-white">Try it now, no sign-up →</a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/55">
              <span className="flex items-center gap-2"><Lock className="size-4 text-brand-400" /> Private by default</span>
              <span className="flex items-center gap-2"><HeartHandshake className="size-4 text-brand-400" /> Free plan, no card</span>
              <span className="flex items-center gap-2"><BookHeart className="size-4 text-brand-400" /> Real community insight</span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md animate-float lg:max-w-none"><ChatPreview /></div>
        </div>
      </section>

      {/* Medications strip */}
      <section className="border-b border-ink-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-5 py-8 text-sm font-semibold text-ink-400">
          <span className="text-ink-500">Support for people taking</span>
          {["Ozempic", "Wegovy", "Mounjaro", "Zepbound", "Compounded semaglutide", "Compounded tirzepatide"].map((m) => (
            <span key={m} className="text-ink-700">{m}</span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-16 bg-white py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionTitle eyebrow="Features" title="Everything you wish you could ask at 2 a.m." text="Practical, kind and always there, so you never feel alone with a new symptom or a big question." />
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="group rounded-3xl bg-ink-50/70 p-7 ring-1 ring-ink-100 transition hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-ink-900/5">
                <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-500 text-white shadow-lg shadow-brand-500/30">
                  <Icon className="size-6" />
                </div>
                <h3 className="mt-6 text-lg font-bold text-ink-900">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-16 bg-ink-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionTitle eyebrow="How it works" title="Up and running in three minutes" />
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="relative rounded-3xl bg-white p-8 ring-1 ring-ink-200">
                <span className="text-gradient text-5xl font-extrabold">{s.n}</span>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calls */}
      <section id="calls" className="scroll-mt-16 overflow-hidden bg-ink-950 py-24 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-400">Video & voice calls</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Face-to-face support, right in your browser</h2>
            <p className="mt-4 text-lg leading-8 text-white/60">
              Start a private call with your accountability buddy, partner or coach. Share one link and you're connected. Calls are
              encrypted end-to-end and go directly between the two of you.
            </p>
            <ul className="mt-8 space-y-4 text-sm text-white/80">
              {[
                [Lock, "End-to-end encrypted (DTLS-SRTP), peer-to-peer"],
                [Wifi, "Works on strict networks via a secure relay"],
                [Video, "HD video, mute and camera controls, no install"],
              ].map(([Icon, t]) => {
                const I = Icon as typeof Lock;
                return <li key={t as string} className="flex items-center gap-3"><I className="size-5 text-brand-400" />{t as string}</li>;
              })}
            </ul>
            <ButtonLink to="/app/call" variant="light" className="mt-10">Start a call <ArrowRight className="size-4" /></ButtonLink>
          </div>
          <div className="relative">
            <div className="absolute -inset-10 rounded-full bg-indigo-600/25 blur-3xl" />
            <div className="relative aspect-video overflow-hidden rounded-3xl bg-gradient-to-br from-ink-800 to-ink-900 ring-1 ring-white/10">
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <div className="mx-auto grid size-24 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-indigo-500 text-3xl font-extrabold">M</div>
                  <p className="mt-4 font-semibold">Maya · your buddy</p>
                  <p className="text-sm text-brand-400">Connected · 12:04</p>
                </div>
              </div>
              <div className="absolute bottom-4 right-4 h-24 w-36 rounded-2xl bg-gradient-to-br from-ink-600 to-ink-700 ring-2 ring-white/20" />
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-3">
                {[Mic, Video].map((I, i) => <span key={i} className="grid size-11 place-items-center rounded-full bg-white/15 backdrop-blur"><I className="size-5" /></span>)}
                <span className="grid size-11 place-items-center rounded-full bg-rose-500">✕</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 bg-white py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <SectionTitle eyebrow="Pricing" title="Start free. Upgrade when you want more." />
          <div className="mt-12"><PricingCards /></div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-16 bg-ink-50 py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionTitle eyebrow="FAQ" title="Questions, answered" />
          <div className="mt-12"><Faq /></div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white px-5 py-24 lg:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-indigo-600 to-fuchsia-600 px-8 py-16 text-center text-white shadow-2xl shadow-indigo-600/30">
          <div className="bg-grid absolute inset-0 opacity-60" />
          <Sparkles className="relative mx-auto size-10" />
          <h2 className="relative mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Your next question deserves a kind answer.</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/80">Join Cadence for free and get support that fits your medication, your dose and your goals.</p>
          <ButtonLink to="/signup" variant="light" className="relative mt-10 px-7 py-3.5 text-base">Create your free account <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </div>
  );
}
