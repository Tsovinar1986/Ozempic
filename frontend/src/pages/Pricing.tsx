import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ChatWidget } from "../components/ChatWidget";
import { PricingCards } from "../components/PricingCards";

export default function Pricing() {
  return (
    <div>
      <Navbar dark={false} />
      <main className="bg-gradient-to-b from-ink-50 to-white pb-24 pt-36">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-ink-900 sm:text-5xl">Simple pricing for every step</h1>
            <p className="mt-4 text-lg text-ink-500">Start free. Upgrade for unlimited chat, voice mode and video calls. Cancel anytime.</p>
          </div>
          <div className="mt-14"><PricingCards /></div>
        </div>
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
