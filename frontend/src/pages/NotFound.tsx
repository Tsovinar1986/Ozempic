import { ButtonLink } from "../components/ui";
import { LogoMark } from "../components/Logo";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <LogoMark className="mx-auto size-14" />
        <h1 className="mt-6 text-4xl font-extrabold text-ink-900">Page not found</h1>
        <p className="mt-2 text-ink-500">The page you're looking for doesn't exist.</p>
        <ButtonLink to="/" className="mt-8">Back home</ButtonLink>
      </div>
    </div>
  );
}
