"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import type postgres from "postgres";
import { z } from "zod";
import { authOptions } from "@/lib/auth/options";
import { getDatabase } from "@/lib/db/client";
import { subscriptionInputSchema, type SubscriptionInput } from "@/lib/subscriptions/validation";

export type MutationResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

const idSchema = z.string().uuid();

async function hasOwnerSession() {
  return Boolean(await getServerSession(authOptions));
}

function inputFromForm(formData: FormData): SubscriptionInput | z.ZodError {
  const parsed = subscriptionInputSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    billingInterval: formData.get("billingInterval"),
    startedOn: formData.get("startedOn"),
    endedOn: formData.get("endedOn") ?? "",
    isActive: formData.get("isActive") === "true" || formData.get("isActive") === "on",
    price: formData.get("price"),
    currency: formData.get("currency"),
    priceEffectiveFrom: formData.get("priceEffectiveFrom"),
    accentColor: formData.get("accentColor"),
  });
  return parsed.success ? parsed.data : parsed.error;
}

function validationFailure(error: z.ZodError): MutationResult {
  return { ok: false, message: "Review the highlighted fields.", fieldErrors: error.flatten().fieldErrors };
}

async function writePrice(
  transaction: postgres.TransactionSql,
  subscriptionId: string,
  input: Pick<SubscriptionInput, "price" | "currency" | "priceEffectiveFrom">,
) {
  await transaction`
    INSERT INTO subscription_price_history (subscription_id, price, currency, effective_from)
    VALUES (${subscriptionId}, ${input.price}, ${input.currency}, ${input.priceEffectiveFrom})
    ON CONFLICT (subscription_id, effective_from) DO UPDATE SET
      price = EXCLUDED.price,
      currency = EXCLUDED.currency
  `;
}

export async function createSubscription(formData: FormData): Promise<MutationResult> {
  if (!(await hasOwnerSession())) return { ok: false, message: "Your session has expired. Sign in again." };
  const input = inputFromForm(formData);
  if (input instanceof z.ZodError) return validationFailure(input);

  try {
    const sql = getDatabase();
    await sql.begin(async (transaction) => {
      const inserted = await transaction<{ id: string }[]>`
        INSERT INTO subscriptions (
          name, category, billing_interval, started_on, ended_on, is_active, accent_color, display_order
        ) VALUES (
          ${input.name}, ${input.category}, ${input.billingInterval}, ${input.startedOn},
          ${input.endedOn || null}, ${input.isActive}, ${input.accentColor},
          (SELECT COALESCE(MAX(display_order), 0) + 1 FROM subscriptions)
        )
        RETURNING id
      `;
      await writePrice(transaction, inserted[0].id, input);
    });
    revalidatePath("/");
    return { ok: true };
  } catch {
    console.warn("SUBSCRIPTION_CREATE_FAILED");
    return { ok: false, message: "The subscription could not be saved. Please try again." };
  }
}

export async function updateSubscription(id: string, formData: FormData): Promise<MutationResult> {
  if (!(await hasOwnerSession())) return { ok: false, message: "Your session has expired. Sign in again." };
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, message: "The subscription could not be found." };
  const input = inputFromForm(formData);
  if (input instanceof z.ZodError) return validationFailure(input);

  try {
    const sql = getDatabase();
    await sql.begin(async (transaction) => {
      const earliest = await transaction<{ effective_from: string }[]>`
        SELECT MIN(effective_from)::text AS effective_from
        FROM subscription_price_history
        WHERE subscription_id = ${parsedId.data}
      `;
      if (earliest[0]?.effective_from && earliest[0].effective_from < input.startedOn) {
        throw new Error("START_AFTER_PRICE_HISTORY");
      }
      const updated = await transaction<{ id: string }[]>`
        UPDATE subscriptions SET
          name = ${input.name}, category = ${input.category}, billing_interval = ${input.billingInterval},
          started_on = ${input.startedOn}, ended_on = ${input.endedOn || null}, is_active = ${input.isActive},
          accent_color = ${input.accentColor}, updated_at = now()
        WHERE id = ${parsedId.data}
        RETURNING id
      `;
      if (!updated[0]) throw new Error("SUBSCRIPTION_NOT_FOUND");
      await writePrice(transaction, parsedId.data, input);
    });
    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.message === "START_AFTER_PRICE_HISTORY") {
      return { ok: false, message: "Review the highlighted fields.", fieldErrors: { startedOn: ["Start date cannot be after existing price history"] } };
    }
    console.warn("SUBSCRIPTION_UPDATE_FAILED");
    return { ok: false, message: "The subscription could not be updated. Please try again." };
  }
}

export async function removeSubscription(id: string): Promise<MutationResult> {
  if (!(await hasOwnerSession())) return { ok: false, message: "Your session has expired. Sign in again." };
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, message: "The subscription could not be found." };

  try {
    const sql = getDatabase();
    const removed = await sql.begin(async (transaction) => {
      await transaction`DELETE FROM subscription_charges WHERE subscription_id = ${parsedId.data}`;
      await transaction`DELETE FROM subscription_price_history WHERE subscription_id = ${parsedId.data}`;
      return transaction<{ id: string }[]>`DELETE FROM subscriptions WHERE id = ${parsedId.data} RETURNING id`;
    });
    if (!removed[0]) return { ok: false, message: "The subscription could not be found." };
    revalidatePath("/");
    return { ok: true };
  } catch {
    console.warn("SUBSCRIPTION_REMOVE_FAILED");
    return { ok: false, message: "The subscription could not be removed. Please try again." };
  }
}
