import type { DashboardData } from "@/lib/db/types";

function currency(value: number, code = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function monthLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

function durationLabel(days: number) {
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  if (years > 0 && months > 0) return `${years}y ${months}mo`;
  if (years > 0) return `${years} ${years === 1 ? "year" : "years"}`;
  if (months > 0) return `${months} ${months === 1 ? "month" : "months"}`;
  return `${Math.max(days, 0)} ${days === 1 ? "day" : "days"}`;
}

function TrendIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 17 6-6 4 4 8-9" />
      <path d="M15 6h6v6" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6.5h14a2 2 0 0 1 2 2v10H5a3 3 0 0 1-3-3v-10a3 3 0 0 1 3-3h12" />
      <path d="M16 11h6v5h-6a2.5 2.5 0 0 1 0-5Z" />
    </svg>
  );
}

export function SubscriptionDashboard({ data }: { data: DashboardData }) {
  const chartMaximum = Math.max(...data.monthlySpending.map((item) => item.amount), 1);
  const asOf = dateLabel(data.asOf);

  return (
    <main className="dashboard-shell">
      <header className="site-header">
        <a className="brand" href="#spending" aria-label="Subtrack dashboard home">
          <span className="brand-mark" aria-hidden="true">S+</span>
          <span>subtrack</span>
        </a>
        <span className="database-status"><i />Test data connected</span>
      </header>

      <div className="dashboard-content">
        <div className="intro-row">
          <div>
            <p className="eyebrow">PERSONAL SUBSCRIPTIONS · AS OF {asOf.toUpperCase()}</p>
            <h1>Know what stays.<br />Know what it costs.</h1>
          </div>
          <p>A quiet, honest view of your recurring spend and how every subscription has changed over time.</p>
        </div>

        <section className="spending-section" id="spending" aria-labelledby="spending-heading">
          <div className="section-heading">
            <span className="section-number">01</span>
            <div><p className="eyebrow">SPENDING OVERVIEW</p><h2 id="spending-heading">The money picture</h2></div>
          </div>

          <div className="spending-grid">
            <div className="totals-column">
              <article className="total-card total-card-primary">
                <span className="metric-icon"><WalletIcon /></span>
                <p>This month</p>
                <strong>{currency(data.currentMonthSpend)}</strong>
                <small>Recorded charges this calendar month</small>
              </article>
              <article className="total-card">
                <span className="metric-icon dark"><TrendIcon /></span>
                <p>Total spending</p>
                <strong>{currency(data.totalSpend)}</strong>
                <small>All charges recorded in your test database</small>
              </article>
            </div>

            <article className="chart-card">
              <div className="chart-heading">
                <div><p>MONTHLY CHARGES</p><h3>Last six months</h3></div>
                <span>USD</span>
              </div>
              <div className="chart" role="img" aria-label={`Monthly subscription spending for six months, ending at ${currency(data.monthlySpending.at(-1)?.amount ?? 0)}`}>
                <div className="chart-scale" aria-hidden="true"><span>{currency(chartMaximum, "USD").replace(".00", "")}</span><span>{currency(chartMaximum / 2, "USD").replace(".00", "")}</span><span>$0</span></div>
                <div className="chart-bars">
                  {data.monthlySpending.map((item, index) => (
                    <div className="chart-column" key={item.month}>
                      <div className={`chart-bar ${index === data.monthlySpending.length - 1 ? "current" : ""}`} style={{ height: `${Math.max(5, (item.amount / chartMaximum) * 100)}%` }}>
                        <span>{currency(item.amount)}</span>
                      </div>
                      <small>{monthLabel(item.month)}</small>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="subscriptions-section" aria-labelledby="subscriptions-heading">
          <div className="section-heading cards-heading">
            <span className="section-number">02</span>
            <div><p className="eyebrow">SUBSCRIPTION INFORMATION</p><h2 id="subscriptions-heading">What you’re keeping</h2></div>
            <span className="subscription-count">{data.subscriptions.length} active</span>
          </div>

          <div className="subscription-grid">
            {data.subscriptions.map((subscription) => (
              <article className="subscription-card" key={subscription.id} style={{ "--service-color": subscription.accentColor } as React.CSSProperties}>
                <div className="card-topline">
                  <span className="service-mark">{subscription.name.slice(0, 2).toUpperCase()}</span>
                  <span className="category-tag">{subscription.category}</span>
                </div>
                <div className="service-title">
                  <h3>{subscription.name}</h3>
                  <p>Since {dateLabel(subscription.startedOn)}</p>
                </div>
                <div className="card-facts">
                  <div><span>Subscribed for</span><strong>{durationLabel(subscription.subscribedDays)}</strong></div>
                  <div><span>Current price</span><strong>{currency(subscription.currentPrice, subscription.currency)}<small>/{subscription.billingInterval === "monthly" ? "mo" : "yr"}</small></strong></div>
                </div>
                <div className="price-history">
                  <div className="history-heading"><span>Price history</span><small>Current since {dateLabel(subscription.currentPriceSince)}</small></div>
                  {subscription.pastPrices.length > 0 ? (
                    <ol>
                      {subscription.pastPrices.map((price) => (
                        <li key={`${subscription.id}-${price.effectiveFrom}`}>
                          <span>{dateLabel(price.effectiveFrom)}</span>
                          <strong>{currency(price.price, price.currency)}</strong>
                        </li>
                      ))}
                    </ol>
                  ) : <p className="no-history">No previous price changes</p>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer><span>Subtrack · Supabase test data</span><span>Read-only by design</span></footer>
      </div>
    </main>
  );
}
