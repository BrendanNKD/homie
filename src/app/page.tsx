import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { SubscriptionDashboard } from "@/components/subscription-dashboard";
import { authOptions } from "@/lib/auth/options";
import { getDashboardData } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

function UnavailableState() {
  return (
    <main className="unavailable-shell">
      <section className="unavailable-card" aria-labelledby="unavailable-title">
        <span className="brand-mark" aria-hidden="true">ST</span>
        <p className="eyebrow">DATA SERVICE UNAVAILABLE</p>
        <h1 id="unavailable-title">We couldn’t load your subscriptions.</h1>
        <p>Please try again shortly. No changes were made.</p>
      </section>
    </main>
  );
}

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  let data;
  try {
    data = await getDashboardData();
  } catch (error) {
    console.error("DASHBOARD_DATA_UNAVAILABLE", error instanceof Error ? error.name : "UnknownError");
    return <UnavailableState />;
  }
  return <SubscriptionDashboard data={data} ownerName={session.user?.name ?? "Owner"} />;
}
