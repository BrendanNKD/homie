import assert from "node:assert/strict";
import test from "node:test";
import { subscriptionInputSchema } from "../../src/lib/subscriptions/validation";

const validInput = {
  name: "Example service",
  category: "Productivity",
  billingInterval: "monthly",
  startedOn: "2026-01-15",
  price: "12.50",
  currency: "USD",
  priceEffectiveFrom: "2026-01-15",
  accentColor: "#4455aa",
};

test("subscription input accepts a valid normalized payload", () => {
  const result = subscriptionInputSchema.safeParse(validInput);
  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.name, "Example service");
    assert.equal(result.data.price, "12.50");
  }
});

test("subscription input rejects unsafe and inconsistent values", () => {
  for (const input of [
    { ...validInput, name: "" },
    { ...validInput, price: "-1" },
    { ...validInput, currency: "usd" },
    { ...validInput, startedOn: "2026-02-01", priceEffectiveFrom: "2026-01-01" },
    { ...validInput, startedOn: "2026-02-30" },
    { ...validInput, priceEffectiveFrom: "2999-01-01" },
    { ...validInput, accentColor: "javascript:alert(1)" },
  ]) {
    assert.equal(subscriptionInputSchema.safeParse(input).success, false);
  }
});
