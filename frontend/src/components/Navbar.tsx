import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { ButtonLink } from "./ui";
import { useAuth } from "../lib/auth";

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/#calls", label: "Calls" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar({ dark = true }: { dark?: boolean }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const solid = scrolled || !dark;
  const linkCls = solid ? "text-ink-600 hover:text-ink-900" : "text-white/75 hover:text-white";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${solid ? "bg-white/85 shadow-sm shadow-ink-900/5 backdrop-blur-lg" : ""}`}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo dark={!solid} />
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={`text-sm font-medium transition ${linkCls}`}>{l.label}</a>
          ))}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <ButtonLink to="/app" variant={solid ? "primary" : "light"}>Open Cadence</ButtonLink>
          ) : (
            <>
              <Link to="/signin" className={`px-3 text-sm font-semibold ${linkCls}`}>Sign in</Link>
              <ButtonLink to="/signup" variant={solid ? "primary" : "light"}>Get started free</ButtonLink>
            </>
          )}
        </div>
        <button className={`md:hidden ${solid ? "text-ink-900" : "text-white"}`} onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <div className="space-y-1 border-t border-ink-100 bg-white px-5 pb-5 pt-2 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium text-ink-700 hover:bg-ink-50">{l.label}</a>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-3">
            <ButtonLink to="/signin" variant="secondary">Sign in</ButtonLink>
            <ButtonLink to="/signup">Get started</ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
