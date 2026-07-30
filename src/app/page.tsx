import { SubscriptionDashboard } from "@/components/subscription-dashboard";
import { getDashboardData } from "@/lib/db/queries";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function databaseErrorCode(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String(error.code).slice(0, 40);
  }
  if (error instanceof Error && error.message === "DATABASE_URL_NOT_CONFIGURED") {
    return "not_configured";
  }
  return "unknown";
}

export default async function Home() {
  let data: Awaited<ReturnType<typeof getDashboardData>> | null = null;

  try {
    data = await getDashboardData();
  } catch (error) {
    console.error("[subtrack:database_unavailable]", databaseErrorCode(error));
  }

  if (data) {
    return <SubscriptionDashboard data={data} />;
  }

  return (
    <main className="unavailable-shell">
      <div className="unavailable-card">
        <span className="brand-mark" aria-hidden="true">S+</span>
        <p className="eyebrow">SUBTRACK</p>
        <h1>Your subscription data is taking a pause.</h1>
        <p>We couldn’t reach the test database. Please try again shortly.</p>
      </div>
    </main>
  );
}
