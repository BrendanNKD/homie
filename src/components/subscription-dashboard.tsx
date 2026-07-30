"use client";

import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState, useTransition } from "react";
import { createSubscription, removeSubscription, updateSubscription, type MutationResult } from "@/app/actions";
import type { DashboardData, SubscriptionSummary } from "@/lib/db/types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const compactCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

type DialogState =
  | { type: "form"; subscription?: SubscriptionSummary }
  | { type: "remove"; subscription: SubscriptionSummary }
  | null;

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00Z`));
}

function formatDuration(days: number) {
  if (days < 60) return `${days} day${days === 1 ? "" : "s"}`;
  if (days < 730) return `${Math.floor(days / 30)} months`;
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  return `${years}y${months ? ` ${months}m` : ""}`;
}

function SubscriptionDialog({ state, onClose }: { state: Exclude<DialogState, null>; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<MutationResult>({ ok: false });
  const subscription = state.type === "form" ? state.subscription : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  function finish(action: Promise<MutationResult>) {
    startTransition(async () => {
      const next = await action;
      setResult(next);
      if (next.ok) {
        onClose();
        router.refresh();
      }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    finish(subscription ? updateSubscription(subscription.id, formData) : createSubscription(formData));
  }

  const errorFor = (field: string) => result.fieldErrors?.[field]?.[0];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <dialog ref={dialogRef} className="management-dialog" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      {state.type === "remove" ? (
        <div className="dialog-content compact-dialog">
          <p className="eyebrow">REMOVE SUBSCRIPTION</p>
          <h2>Remove {state.subscription.name}?</h2>
          <p>This permanently removes the subscription and its price history. This action cannot be undone.</p>
          {result.message ? <p className="form-alert" role="alert">{result.message}</p> : null}
          <div className="dialog-actions">
            <button className="button secondary-button" type="button" onClick={onClose} disabled={pending}>Cancel</button>
            <button className="button danger-button" type="button" onClick={() => finish(removeSubscription(state.subscription.id))} disabled={pending}>
              {pending ? "Removing…" : "Remove subscription"}
            </button>
          </div>
        </div>
      ) : (
        <form className="dialog-content subscription-form" onSubmit={submit} noValidate>
          <div className="dialog-heading">
            <div><p className="eyebrow">{subscription ? "EDIT SUBSCRIPTION" : "NEW SUBSCRIPTION"}</p><h2>{subscription ? subscription.name : "Add subscription"}</h2></div>
            <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}>×</button>
          </div>
          <div className="form-grid">
            <div className="form-field full-field">
              <label htmlFor="subscription-name">Name</label>
              <input id="subscription-name" name="name" defaultValue={subscription?.name} maxLength={80} required autoFocus aria-invalid={Boolean(errorFor("name"))} aria-describedby={errorFor("name") ? "name-error" : undefined} />
              {errorFor("name") ? <small id="name-error" className="field-error">{errorFor("name")}</small> : null}
            </div>
            <div className="form-field">
              <label htmlFor="subscription-category">Category</label>
              <input id="subscription-category" name="category" defaultValue={subscription?.category} maxLength={40} required aria-invalid={Boolean(errorFor("category"))} aria-describedby={errorFor("category") ? "category-error" : undefined} />
              {errorFor("category") ? <small id="category-error" className="field-error">{errorFor("category")}</small> : null}
            </div>
            <div className="form-field">
              <label htmlFor="billing-interval">Billing interval</label>
              <select id="billing-interval" name="billingInterval" defaultValue={subscription?.billingInterval ?? "monthly"}><option value="monthly">Monthly</option><option value="annual">Annual</option></select>
            </div>
            <div className="form-field">
              <label htmlFor="started-on">Start date</label>
              <input id="started-on" name="startedOn" type="date" defaultValue={subscription?.startedOn ?? today} required aria-invalid={Boolean(errorFor("startedOn"))} aria-describedby={errorFor("startedOn") ? "started-error" : undefined} />
              {errorFor("startedOn") ? <small id="started-error" className="field-error">{errorFor("startedOn")}</small> : null}
            </div>
            <div className="form-field">
              <label htmlFor="accent-color">Accent color</label>
              <input id="accent-color" name="accentColor" type="color" defaultValue={subscription?.accentColor ?? "#4455aa"} required aria-invalid={Boolean(errorFor("accentColor"))} />
              {errorFor("accentColor") ? <small className="field-error">{errorFor("accentColor")}</small> : null}
            </div>
            <div className="form-field">
              <label htmlFor="price">Price</label>
              <input id="price" name="price" inputMode="decimal" defaultValue={subscription?.currentPrice.toFixed(2) ?? ""} placeholder="0.00" required aria-invalid={Boolean(errorFor("price"))} aria-describedby={errorFor("price") ? "price-error" : undefined} />
              {errorFor("price") ? <small id="price-error" className="field-error">{errorFor("price")}</small> : null}
            </div>
            <div className="form-field">
              <label htmlFor="currency">Currency</label>
              <select id="currency" name="currency" defaultValue="USD"><option value="USD">USD</option></select>
            </div>
            <div className="form-field full-field">
              <label htmlFor="price-effective-from">Price effective date</label>
              <input id="price-effective-from" name="priceEffectiveFrom" type="date" defaultValue={subscription?.currentPriceSince ?? today} required aria-invalid={Boolean(errorFor("priceEffectiveFrom"))} aria-describedby={errorFor("priceEffectiveFrom") ? "effective-error" : undefined} />
              <small>Changing the date adds or corrects a price-history entry.</small>
              {errorFor("priceEffectiveFrom") ? <small id="effective-error" className="field-error">{errorFor("priceEffectiveFrom")}</small> : null}
            </div>
          </div>
          <input type="hidden" name="isActive" value="true" />
          <input type="hidden" name="endedOn" value="" />
          {result.message ? <p className="form-alert" role="alert">{result.message}</p> : null}
          <div className="dialog-actions">
            <button className="button secondary-button" type="button" onClick={onClose} disabled={pending}>Cancel</button>
            <button className="button primary-button" type="submit" disabled={pending}>{pending ? "Saving…" : subscription ? "Save changes" : "Save subscription"}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export function SubscriptionDashboard({ data, ownerName }: { data: DashboardData; ownerName: string }) {
  const [dialog, setDialog] = useState<DialogState>(null);
  const maxSpend = Math.max(...data.monthlySpending.map((item) => item.amount), 1);
  const scaleTop = Math.ceil(maxSpend / 25) * 25;

  return (
    <div className="dashboard-shell">
      <header className="site-header">
        <div className="brand"><span className="brand-mark">ST</span><span>Subtrack</span></div>
        <div className="header-actions">
          <span className="owner-name">{ownerName}</span>
          <button className="button secondary-button small-button" type="button" onClick={() => setDialog({ type: "form" })}>Add subscription</button>
          <button className="button text-button small-button" type="button" onClick={() => signOut({ callbackUrl: "/login" })}>Sign out</button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="intro-row">
          <div><p className="eyebrow">SUBSCRIPTION CLARITY</p><h1>Know what stays.<br />Know what it costs.</h1></div>
          <p>Your private recurring-commitment view, calculated directly from the subscriptions and prices you maintain.</p>
        </div>

        <section className="spending-section" aria-labelledby="spending-heading">
          <div className="section-heading"><span className="section-number">01</span><div><p className="eyebrow">SPENDING OVERVIEW</p><h2 id="spending-heading">The money picture</h2></div></div>
          <div className="spending-grid">
            <div className="totals-column">
              <article className="total-card total-card-primary"><p>Monthly commitment</p><strong>{currency.format(data.currentMonthSpend)}</strong><small>Latest monthly-equivalent recurring cost</small></article>
              <article className="total-card"><p>Annual commitment</p><strong>{currency.format(data.totalSpend)}</strong><small>Monthly commitment projected across 12 months</small></article>
            </div>
            <article className="chart-card">
              <div className="chart-heading"><div><p>RECURRING COMMITMENT TREND</p><h3>Last 6 months</h3></div><span>USD</span></div>
              <div className="chart" aria-label="Monthly recurring commitment bar chart">
                <div className="chart-scale" aria-hidden="true"><span>{compactCurrency.format(scaleTop)}</span><span>{compactCurrency.format(scaleTop / 2)}</span><span>$0</span></div>
                <div className="chart-bars">
                  {data.monthlySpending.map((item, index) => {
                    const current = index === data.monthlySpending.length - 1;
                    return <div className="chart-column" key={item.month}><div className={`chart-bar${current ? " current" : ""}`} style={{ height: `${Math.max((item.amount / maxSpend) * 82, 3)}%` }}><span>{currency.format(item.amount)}</span></div><time dateTime={item.month}>{monthFormatter.format(new Date(`${item.month}T00:00:00Z`))}</time></div>;
                  })}
                </div>
              </div>
            </article>
          </div>
        </section>

        <section aria-labelledby="subscriptions-heading">
          <div className="section-heading cards-heading"><span className="section-number">02</span><div><p className="eyebrow">ACTIVE SUBSCRIPTIONS</p><h2 id="subscriptions-heading">What you’re keeping</h2></div><span className="subscription-count">{data.subscriptions.length} active</span></div>
          {data.subscriptions.length === 0 ? (
            <div className="empty-state"><p className="eyebrow">YOUR LIST IS CLEAR</p><h3>No subscriptions yet</h3><p>Add your first real subscription. The graph and totals will recalculate automatically.</p><button className="button primary-button" type="button" onClick={() => setDialog({ type: "form" })}>Add subscription</button></div>
          ) : (
            <div className="subscription-grid">
              {data.subscriptions.map((subscription) => (
                <article className="subscription-card" key={subscription.id} style={{ "--service-color": subscription.accentColor } as React.CSSProperties}>
                  <div className="card-topline"><span className="service-mark" aria-hidden="true">{subscription.name.slice(0, 2).toUpperCase()}</span><span className="category-tag">{subscription.category}</span></div>
                  <div className="service-title"><h3>{subscription.name}</h3><p>Started {formatDate(subscription.startedOn)}</p></div>
                  <div className="card-facts"><div><span>Subscription age</span><strong>{formatDuration(subscription.subscribedDays)}</strong></div><div><span>Current price</span><strong>{currency.format(subscription.currentPrice)}<small>/{subscription.billingInterval === "monthly" ? "mo" : "yr"}</small></strong></div></div>
                  <div className="price-history"><div className="history-heading"><span>Price history</span><small>Current since {formatDate(subscription.currentPriceSince)}</small></div>{subscription.pastPrices.length ? <ol>{subscription.pastPrices.map((price) => <li key={price.effectiveFrom}><span>From {formatDate(price.effectiveFrom)}</span><strong>{currency.format(price.price)}</strong></li>)}</ol> : <p className="no-history">No previous price changes</p>}</div>
                  <div className="card-actions"><button className="button secondary-button small-button" type="button" aria-label={`Edit ${subscription.name}`} onClick={() => setDialog({ type: "form", subscription })}>Edit</button><button className="button text-button danger-text small-button" type="button" aria-label={`Remove ${subscription.name}`} onClick={() => setDialog({ type: "remove", subscription })}>Remove</button></div>
                </article>
              ))}
            </div>
          )}
        </section>
        <footer><span>Data as of {data.asOf}</span><span>Private PostgreSQL-backed dashboard</span></footer>
      </main>
      {dialog ? <SubscriptionDialog state={dialog} onClose={() => setDialog(null)} /> : null}
    </div>
  );
}
