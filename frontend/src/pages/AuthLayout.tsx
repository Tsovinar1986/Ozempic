import type { ReactNode } from "react";
import { Quote } from "lucide-react";
import { Logo } from "../components/Logo";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-20">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">{title}</h1>
          <p className="mt-2 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        <p className="text-xs text-ink-400">Cadence offers information and support, not medical advice.</p>
      </div>
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -right-32 -top-32 size-[32rem] rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 size-[30rem] rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="relative flex h-full flex-col justify-end p-16 text-white">
          <Quote className="size-10 text-brand-400" />
          <p className="mt-6 max-w-md text-2xl font-semibold leading-snug">
            The first weeks raise a hundred small questions. Cadence is there for every one of them, day or night.
          </p>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm">
            {[["24/7", "always on"], ["4", "medications"], ["1:1", "video calls"]].map(([n, l]) => (
              <div key={l} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <p className="text-2xl font-extrabold">{n}</p>
                <p className="text-white/55">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
