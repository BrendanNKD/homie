import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { authOptions } from "@/lib/auth/options";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-heading">
        <div className="brand login-brand"><span className="brand-mark">ST</span><span>Subtrack</span></div>
        <p className="eyebrow">PRIVATE SUBSCRIPTION MANAGER</p>
        <h1 id="login-heading">Welcome back</h1>
        <p>Sign in to manage your subscriptions and recurring commitments.</p>
        <LoginForm />
      </section>
    </main>
  );
}
