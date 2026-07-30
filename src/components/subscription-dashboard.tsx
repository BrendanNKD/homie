"use client";

import { FormEvent, useMemo, useRef, useState } from "react";

type Category = "Entertainment" | "Productivity" | "Lifestyle" | "Cloud" | "Wellness";
type BillingCycle = "Monthly" | "Annual";

type Subscription = {
  id: string;
  name: string;
  short: string;
  color: string;
  price: number;
  cycle: BillingCycle;
  category: Category;
  renewal: string;
  payment: string;
  review?: boolean;
};

type IconName =
  | "grid"
  | "card"
  | "calendar"
  | "bell"
  | "settings"
  | "plus"
  | "search"
  | "arrow"
  | "trend"
  | "chevron"
  | "close";

const DEMO_TODAY = new Date("2026-07-30T12:00:00Z");

const seedSubscriptions: Subscription[] = [
  { id: "netflix", name: "Netflix", short: "N", color: "#e50914", price: 22.99, cycle: "Monthly", category: "Entertainment", renewal: "2026-08-02", payment: "•••• 4242" },
  { id: "notion", name: "Notion", short: "N", color: "#111111", price: 10, cycle: "Monthly", category: "Productivity", renewal: "2026-08-05", payment: "•••• 4242" },
  { id: "spotify", name: "Spotify", short: "S", color: "#1ed760", price: 11.99, cycle: "Monthly", category: "Entertainment", renewal: "2026-08-08", payment: "•••• 8080" },
  { id: "icloud", name: "iCloud+", short: "iC", color: "#1b85ff", price: 2.99, cycle: "Monthly", category: "Cloud", renewal: "2026-08-11", payment: "•••• 8080" },
  { id: "figma", name: "Figma", short: "F", color: "#a259ff", price: 144, cycle: "Annual", category: "Productivity", renewal: "2026-08-18", payment: "•••• 4242", review: true },
  { id: "headspace", name: "Headspace", short: "H", color: "#f47d31", price: 69.99, cycle: "Annual", category: "Wellness", renewal: "2026-09-04", payment: "•••• 4242", review: true },
  { id: "strava", name: "Strava", short: "S", color: "#fc4c02", price: 79.99, cycle: "Annual", category: "Lifestyle", renewal: "2026-09-21", payment: "•••• 8080" },
];

const trend = [
  { month: "Mar", value: 69 },
  { month: "Apr", value: 73 },
  { month: "May", value: 76 },
  { month: "Jun", value: 76 },
  { month: "Jul", value: 81 },
  { month: "Aug", value: 78 },
];

const categories: Category[] = ["Entertainment", "Productivity", "Lifestyle", "Cloud", "Wellness"];
const categoryColors: Record<Category, string> = {
  Entertainment: "#252525",
  Productivity: "#c7f36b",
  Lifestyle: "#9277e8",
  Cloud: "#64b5f6",
  Wellness: "#ff9b73",
};

function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    card: <><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5"/></>,
    trend: <><path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    close: <path d="M6 6l12 12M18 6 6 18"/>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function monthlyEquivalent(subscription: Subscription) {
  return subscription.cycle === "Monthly" ? subscription.price : subscription.price / 12;
}

function currency(value: number, digits = 2) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

function daysUntil(date: string) {
  return Math.ceil((new Date(`${date}T12:00:00Z`).getTime() - DEMO_TODAY.getTime()) / 86_400_000);
}

const emptyForm = { name: "", price: "", cycle: "Monthly" as BillingCycle, category: "Entertainment" as Category, renewal: "" };

export function SubscriptionDashboard() {
  const [subscriptions, setSubscriptions] = useState(seedSubscriptions);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | Category>("All");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [announcement, setAnnouncement] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  const monthlySpend = useMemo(() => subscriptions.reduce((sum, item) => sum + monthlyEquivalent(item), 0), [subscriptions]);
  const reviewSavings = useMemo(() => subscriptions.filter((item) => item.review).reduce((sum, item) => sum + monthlyEquivalent(item), 0), [subscriptions]);
  const filtered = useMemo(() => subscriptions.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && (category === "All" || item.category === category);
  }), [subscriptions, query, category]);
  const upcoming = useMemo(() => [...subscriptions].sort((a, b) => a.renewal.localeCompare(b.renewal)).slice(0, 4), [subscriptions]);
  const allocations = useMemo(() => categories.map((name) => ({
    name,
    value: subscriptions.filter((item) => item.category === name).reduce((sum, item) => sum + monthlyEquivalent(item), 0),
  })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value), [subscriptions]);

  function openDialog() {
    setErrors({});
    setAnnouncement("");
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
    setForm(emptyForm);
    setErrors({});
  }

  function updateForm<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function addSubscription(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const parsedPrice = Number(form.price);
    if (!form.name.trim()) nextErrors.name = "Enter a subscription name.";
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0 || parsedPrice > 10000) nextErrors.price = "Enter a price between $0.01 and $10,000.";
    if (!form.renewal) nextErrors.renewal = "Choose the next renewal date.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const cleanName = form.name.trim();
    const newSubscription: Subscription = {
      id: `demo-${Date.now()}`,
      name: cleanName,
      short: cleanName.slice(0, 2).toUpperCase(),
      color: categoryColors[form.category],
      price: parsedPrice,
      cycle: form.cycle,
      category: form.category,
      renewal: form.renewal,
      payment: "Demo card",
    };
    setSubscriptions((current) => [newSubscription, ...current]);
    dialogRef.current?.close();
    setForm(emptyForm);
    setErrors({});
    setAnnouncement(`${cleanName} was added to your demo subscriptions.`);
  }

  const annualSpend = monthlySpend * 12;
  const maxTrend = Math.max(...trend.map((item) => item.value));

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="Subtrack dashboard home">
          <span className="brand-mark">S<span>+</span></span>
          <span>subtrack</span>
        </a>
        <nav className="nav-list">
          <a className="nav-item active" href="#top" aria-current="page"><Icon name="grid" />Overview</a>
          <a className="nav-item" href="#subscriptions"><Icon name="card" />Subscriptions</a>
          <a className="nav-item" href="#renewals"><Icon name="calendar" />Calendar</a>
          <a className="nav-item" href="#renewals"><Icon name="bell" />Reminders<span className="nav-count">3</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="tip-card">
            <span className="tip-icon"><Icon name="trend" /></span>
            <strong>Trim your spend</strong>
            <p>Two plans look ready for a quick review.</p>
            <a href="#subscriptions">Review now <Icon name="arrow" size={15} /></a>
          </div>
          <button className="nav-item settings-button" type="button" disabled title="Settings are not available in this demo"><Icon name="settings" />Settings</button>
          <div className="profile">
            <span className="avatar" aria-hidden="true">AM</span>
            <span><strong>Alex Morgan</strong><small>Personal workspace</small></span>
            <span className="more" aria-hidden="true">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="top">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">S<span>+</span></span><strong>subtrack</strong></div>
          <button className="icon-button notification-button" type="button" aria-label="Notifications — three upcoming reminders" title="Notifications are demo-only">
            <Icon name="bell" /><span className="notification-dot">3</span>
          </button>
        </header>

        <div className="content-wrap">
          <section className="welcome-row" aria-labelledby="page-title">
            <div>
              <p className="eyebrow">THURSDAY, JULY 30</p>
              <h1 id="page-title">Good morning, Alex.</h1>
              <p className="intro">Here’s what your money is doing while you’re not looking.</p>
            </div>
            <button className="button primary-button" type="button" onClick={openDialog}><Icon name="plus" />Add subscription</button>
          </section>

          <p className="sr-only" role="status" aria-live="polite">{announcement}</p>

          <section className="metrics-grid" aria-label="Subscription summary">
            <article className="metric-card featured">
              <div className="metric-top"><span>Monthly spend</span><span className="metric-icon"><Icon name="card" /></span></div>
              <strong>{currency(monthlySpend)}</strong>
              <p><span className="positive">↓ 4.2%</span> from last month</p>
              <div className="mini-bars" aria-hidden="true">{[35, 50, 42, 68, 60, 82, 72, 92, 78, 88].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Yearly forecast</span><span className="metric-icon pale"><Icon name="trend" /></span></div>
              <strong>{currency(annualSpend, 0)}</strong>
              <p>Based on current plans</p>
              <span className="forecast-badge">On track</span>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Active plans</span><span className="metric-icon violet"><Icon name="grid" /></span></div>
              <strong>{subscriptions.length}</strong>
              <p>Across {allocations.length} categories</p>
              <div className="avatar-stack" aria-label={`${subscriptions.length} active subscription services`}>
                {subscriptions.slice(0, 4).map((item) => <span key={item.id} style={{ background: item.color }}>{item.short}</span>)}
                {subscriptions.length > 4 && <span className="stack-more">+{subscriptions.length - 4}</span>}
              </div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Savings opportunity</span><span className="metric-icon orange"><Icon name="trend" /></span></div>
              <strong>{currency(reviewSavings)}</strong>
              <p>per month to reconsider</p>
              <a className="text-link" href="#subscriptions">See suggestions <Icon name="arrow" size={15} /></a>
            </article>
          </section>

          <div className="dashboard-grid">
            <div className="primary-column">
              <section className="panel spending-panel" aria-labelledby="spending-title">
                <div className="panel-heading">
                  <div><p className="section-kicker">SPENDING</p><h2 id="spending-title">Where it’s going</h2></div>
                  <button className="select-look" type="button" disabled title="The MVP uses a fixed six-month demo range">Last 6 months <span>⌄</span></button>
                </div>
                <div className="spending-layout">
                  <div className="trend-chart" role="img" aria-label={`Monthly spending trend from ${currency(trend[0].value, 0)} in March to ${currency(trend[5].value, 0)} in August`}>
                    <div className="chart-y"><span>$90</span><span>$60</span><span>$30</span><span>$0</span></div>
                    <div className="chart-bars">
                      {trend.map((item, index) => <div className="bar-column" key={item.month}>
                        <div className={`bar ${index === trend.length - 1 ? "current" : ""}`} style={{ height: `${(item.value / maxTrend) * 100}%` }}><span className="bar-tooltip">${item.value}</span></div>
                        <span>{item.month}</span>
                      </div>)}
                    </div>
                  </div>
                  <div className="allocation">
                    <h3>By category</h3>
                    <div className="donut" style={{ background: `conic-gradient(${allocations.map((item, index) => {
                      const total = allocations.reduce((sum, entry) => sum + entry.value, 0);
                      const before = allocations.slice(0, index).reduce((sum, entry) => sum + entry.value, 0) / total * 100;
                      const after = before + item.value / total * 100;
                      return `${categoryColors[item.name]} ${before}% ${after}%`;
                    }).join(", ")})` }} aria-hidden="true"><span><strong>{currency(monthlySpend, 0)}</strong><small>/ mo</small></span></div>
                    <ul className="allocation-list">
                      {allocations.slice(0, 4).map((item) => <li key={item.name}><span className="legend-dot" style={{ background: categoryColors[item.name] }} /><span>{item.name}</span><strong>{Math.round(item.value / monthlySpend * 100)}%</strong></li>)}
                    </ul>
                  </div>
                </div>
              </section>

              <section className="panel subscriptions-panel" id="subscriptions" aria-labelledby="subscriptions-title">
                <div className="panel-heading subscriptions-heading">
                  <div><p className="section-kicker">YOUR PLANS</p><h2 id="subscriptions-title">Subscriptions</h2></div>
                  <span className="result-count">{filtered.length} of {subscriptions.length}</span>
                </div>
                <div className="table-tools">
                  <label className="search-box"><span className="sr-only">Search subscriptions</span><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search subscriptions" /></label>
                  <label className="filter-box"><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value as "All" | Category)}><option value="All">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
                </div>
                {filtered.length ? <div className="table-scroll"><table>
                  <thead><tr><th>Subscription</th><th>Category</th><th>Price</th><th>Next renewal</th><th>Status</th><th><span className="sr-only">Open details</span></th></tr></thead>
                  <tbody>{filtered.map((item) => <tr key={item.id}>
                    <td data-label="Subscription"><span className="service-logo" style={{ background: item.color }}>{item.short}</span><span className="service-name"><strong>{item.name}</strong><small>{item.payment}</small></span></td>
                    <td data-label="Category"><span className="category-pill"><i style={{ background: categoryColors[item.category] }} />{item.category}</span></td>
                    <td data-label="Price"><strong>{currency(item.price)}</strong><small className="cycle">/{item.cycle === "Monthly" ? "mo" : "yr"}</small></td>
                    <td data-label="Next renewal"><strong>{formatDate(item.renewal)}</strong><small className="due-text">{daysUntil(item.renewal) <= 7 ? `in ${daysUntil(item.renewal)} days` : "scheduled"}</small></td>
                    <td data-label="Status"><span className={item.review ? "status review" : "status active"}>{item.review ? "Review" : "Active"}</span></td>
                    <td><button className="row-button" type="button" aria-label={`View ${item.name} details`} title="Details are not included in the MVP" disabled><Icon name="chevron" /></button></td>
                  </tr>)}</tbody>
                </table></div> : <div className="empty-state"><span><Icon name="search" size={24} /></span><h3>No subscriptions found</h3><p>Try another search or show all categories.</p><button type="button" className="button secondary-button" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button></div>}
              </section>
            </div>

            <aside className="renewal-column" id="renewals" aria-labelledby="renewals-title">
              <section className="panel renewal-panel">
                <div className="panel-heading"><div><p className="section-kicker">COMING UP</p><h2 id="renewals-title">Renewals</h2></div><span className="month-label">AUG</span></div>
                <div className="renewal-list">
                  {upcoming.map((item) => <article className="renewal-item" key={item.id}>
                    <div className="date-block"><strong>{new Date(`${item.renewal}T12:00:00Z`).getUTCDate()}</strong><span>{new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(new Date(`${item.renewal}T12:00:00Z`))}</span></div>
                    <span className="service-logo small" style={{ background: item.color }}>{item.short}</span>
                    <div className="renewal-info"><strong>{item.name}</strong><span>{item.cycle} · {currency(item.price)}</span></div>
                    <span className="reminder-chip"><Icon name="bell" size={13} />{daysUntil(item.renewal) <= 3 ? "Soon" : "Set"}</span>
                  </article>)}
                </div>
                <div className="reminder-note"><span><Icon name="bell" /></span><div><strong>Reminders are ready</strong><p>This demo previews alerts 3 days before a charge. No notifications are actually sent.</p></div></div>
                <button className="button secondary-button full-button" type="button" disabled title="Calendar view is planned after the MVP">View full calendar</button>
              </section>
              <section className="insight-card">
                <span className="sparkle">✦</span>
                <p>SMART INSIGHT</p>
                <h3>You could save <strong>{currency(reviewSavings * 12, 0)}</strong> this year.</h3>
                <span>Review Figma and Headspace before their annual renewals.</span>
                <a href="#subscriptions">Find savings <Icon name="arrow" size={16} /></a>
              </section>
            </aside>
          </div>
          <footer><span>Subtrack demo · Fictional data only</span><span>Built for calmer money decisions.</span></footer>
        </div>
      </main>

      <dialog className="add-dialog" ref={dialogRef} onCancel={() => setErrors({})}>
        <form method="dialog" className="dialog-close-form"><button type="submit" className="icon-button" aria-label="Close add subscription dialog"><Icon name="close" /></button></form>
        <form onSubmit={addSubscription} noValidate>
          <div className="dialog-icon"><Icon name="plus" size={24} /></div>
          <p className="section-kicker">NEW PLAN</p>
          <h2>Add a subscription</h2>
          <p className="dialog-intro">Add a fictional plan to see the dashboard update. It resets when you refresh.</p>
          <div className="field-grid">
            <label className="field full"><span>Name</span><input autoFocus maxLength={40} value={form.name} onChange={(event) => updateForm("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} placeholder="e.g. YouTube Premium" />{errors.name && <small className="field-error" id="name-error">{errors.name}</small>}</label>
            <label className="field"><span>Price (USD)</span><input type="number" min="0.01" max="10000" step="0.01" inputMode="decimal" value={form.price} onChange={(event) => updateForm("price", event.target.value)} aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? "price-error" : undefined} placeholder="12.99" />{errors.price && <small className="field-error" id="price-error">{errors.price}</small>}</label>
            <label className="field"><span>Billing cycle</span><select value={form.cycle} onChange={(event) => updateForm("cycle", event.target.value as BillingCycle)}><option>Monthly</option><option>Annual</option></select></label>
            <label className="field"><span>Category</span><select value={form.category} onChange={(event) => updateForm("category", event.target.value as Category)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="field"><span>Next renewal</span><input type="date" min="2026-07-30" value={form.renewal} onChange={(event) => updateForm("renewal", event.target.value)} aria-invalid={Boolean(errors.renewal)} aria-describedby={errors.renewal ? "renewal-error" : undefined} />{errors.renewal && <small className="field-error" id="renewal-error">{errors.renewal}</small>}</label>
          </div>
          <div className="dialog-actions"><button className="button secondary-button" type="button" onClick={closeDialog}>Cancel</button><button className="button primary-button" type="submit">Add to dashboard <Icon name="arrow" /></button></div>
        </form>
      </dialog>
    </div>
  );
}
