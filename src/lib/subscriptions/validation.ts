import { z } from "zod";

const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const money = /^(?:0\.[0-9]{1,2}|[1-9][0-9]{0,9}(?:\.[0-9]{1,2})?)$/;

function isCalendarDate(value: string) {
  if (!isoDate.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

const calendarDate = z.string().refine(isCalendarDate, "Enter a valid date");

export const subscriptionInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Name must be 80 characters or fewer"),
  category: z.string().trim().min(1, "Category is required").max(40, "Category must be 40 characters or fewer"),
  billingInterval: z.enum(["monthly", "annual"]),
  startedOn: calendarDate,
  endedOn: z.union([z.literal(""), calendarDate]).optional().default(""),
  isActive: z.boolean().optional().default(true),
  price: z.string().trim().regex(money, "Price must be a positive amount with at most two decimals"),
  currency: z.literal("USD", { error: "Only USD is supported in this release" }),
  priceEffectiveFrom: calendarDate,
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Choose a valid color"),
}).superRefine((value, context) => {
  const today = new Date().toISOString().slice(0, 10);
  if (value.startedOn > today) {
    context.addIssue({ code: "custom", path: ["startedOn"], message: "Start date cannot be in the future" });
  }
  if (value.priceEffectiveFrom > today) {
    context.addIssue({ code: "custom", path: ["priceEffectiveFrom"], message: "Price date cannot be in the future" });
  }
  if (value.priceEffectiveFrom < value.startedOn) {
    context.addIssue({ code: "custom", path: ["priceEffectiveFrom"], message: "Price date cannot be before the subscription start" });
  }
  if (value.endedOn && value.endedOn < value.startedOn) {
    context.addIssue({ code: "custom", path: ["endedOn"], message: "End date cannot be before the subscription start" });
  }
  if (!value.isActive && !value.endedOn) {
    context.addIssue({ code: "custom", path: ["endedOn"], message: "Inactive subscriptions need an end date" });
  }
  if (value.isActive && value.endedOn) {
    context.addIssue({ code: "custom", path: ["endedOn"], message: "Active subscriptions cannot have an end date" });
  }
});

export type SubscriptionInput = z.infer<typeof subscriptionInputSchema>;
