import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-ink-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-ink-500">
            A friendly companion for your GLP-1 journey. Cadence offers information and support, not medical advice.
            Always talk to your doctor or pharmacist about your treatment.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900">Product</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-500">
            <li><a href="/#features" className="hover:text-ink-900">Features</a></li>
            <li><Link to="/pricing" className="hover:text-ink-900">Pricing</Link></li>
            <li><a href="/#calls" className="hover:text-ink-900">Video calls</a></li>
            <li><a href="/#faq" className="hover:text-ink-900">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900">Account</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-500">
            <li><Link to="/signup" className="hover:text-ink-900">Create account</Link></li>
            <li><Link to="/signin" className="hover:text-ink-900">Sign in</Link></li>
            <li><Link to="/app/billing" className="hover:text-ink-900">Billing</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-100 py-6 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} Cadence. If you think you may be having a medical emergency, call your local emergency number.
      </div>
    </footer>
  );
}
