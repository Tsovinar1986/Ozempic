import { Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth, useAuth } from "./lib/auth";
import Landing from "./pages/Landing";
import Pricing from "./pages/Pricing";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Onboarding from "./pages/Onboarding";
import Checkout from "./pages/Checkout";
import NotFound from "./pages/NotFound";
import AppLayout from "./pages/app/AppLayout";
import Chat from "./pages/app/Chat";
import Call from "./pages/app/Call";
import Billing from "./pages/app/Billing";

function GuestOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  // Guests may still open sign-in / sign-up (to sign in or save their account).
  return user && !user.is_guest ? <Navigate to={user.onboarded ? "/app" : "/onboarding"} replace /> : <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/signin" element={<GuestOnly><SignIn /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><SignUp /></GuestOnly>} />
      <Route path="/onboarding" element={<RequireAuth><Onboarding /></RequireAuth>} />
      <Route path="/checkout/:plan" element={<RequireAuth><Checkout /></RequireAuth>} />
      <Route path="/app" element={<RequireAuth onboarded><AppLayout /></RequireAuth>}>
        <Route index element={<Chat />} />
        <Route path="c/:id" element={<Chat />} />
        <Route path="call" element={<Call />} />
        <Route path="call/:room" element={<Call />} />
        <Route path="billing" element={<Billing />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
