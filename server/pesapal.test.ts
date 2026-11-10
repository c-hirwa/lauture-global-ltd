import { beforeEach, describe, expect, it, vi } from "vitest";

// ---- Fakes -----------------------------------------------------------------
type Update = { table: string; values: Record<string, unknown> };
const updates: Update[] = [];
let transaction: Record<string, unknown> | null;
let emailClaimed: boolean;

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from(table: string) {
      let updating = false;
      const q = {
        select: () => q,
        eq: () => q,
        is: () => q,
        ilike: () => q,
        order: () => q,
        limit: () => q,
        update(values: Record<string, unknown>) {
          updating = true;
          updates.push({ table, values });
          return q;
        },
        maybeSingle: async () => ({ data: table === "transactions" ? transaction : { id: "client-1" }, error: null }),
        // Awaiting the builder itself (updates, and the email "claim" update ... select("id")).
        then: (resolve: (v: unknown) => unknown) =>
          resolve({ data: updating && emailClaimed ? [{ id: "tx-1" }] : [], error: null }),
      };
      return q;
    },
  }),
}));

const sendEmail = vi.fn();
vi.mock("./email.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./email")>();
  return { ...actual, sendEmail: (...args: unknown[]) => sendEmail(...args) };
});

import { syncTransaction } from "./pesapal";

/** Pesapal's two calls: token, then transaction status. */
const pesapalSays = (status: Record<string, unknown>) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => ({
      ok: true,
      status: 200,
      json: async () => (String(url).includes("RequestToken") ? { token: "t" } : status),
    })),
  );

const paid = { status_code: 1, payment_status_description: "Completed", amount: 1260, currency: "USD", payment_method: "MTN", confirmation_code: "ABC123", merchant_reference: "LG-comprehensive-1" };

const statusUpdates = () => updates.filter((u) => u.table === "transactions" && "status" in u.values).map((u) => u.values.status);
const clientUpdates = () => updates.filter((u) => u.table === "clients").map((u) => u.values.payment_status);

describe("syncTransaction", () => {
  beforeEach(() => {
    Object.assign(process.env, {
      PESAPAL_CONSUMER_KEY: "k",
      PESAPAL_CONSUMER_SECRET: "s",
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "service",
      TEAM_NOTIFY_EMAIL: "team@example.com",
    });
    updates.length = 0;
    emailClaimed = true;
    sendEmail.mockReset().mockResolvedValue("sent");
    transaction = {
      id: "tx-1",
      status: "pending",
      email: "ama@example.com",
      full_name: "Ama Mensah",
      merchant_reference: "LG-comprehensive-1",
      package_type: "comprehensive",
      amount: 1260,
      currency: "USD",
    };
  });

  it("marks a fully paid order completed, marks the client paid, and emails client and team", async () => {
    pesapalSays(paid);
    const result = await syncTransaction("track-1");
    expect(result.status).toBe("completed");
    expect(statusUpdates()).toEqual(["completed"]);
    expect(clientUpdates()).toEqual(["paid"]);
    expect(sendEmail.mock.calls.map((c) => (c[1] as { to: string }).to).sort()).toEqual(["ama@example.com", "team@example.com"]);
  });

  it("does not mark an underpaid order as paid", async () => {
    pesapalSays({ ...paid, amount: 10 });
    const result = await syncTransaction("track-1");
    expect(result.status).toBe("amount_mismatch");
    expect(statusUpdates()).toEqual(["amount_mismatch"]);
    expect(clientUpdates()).toEqual([]);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("does not accept the right number in the wrong currency", async () => {
    pesapalSays({ ...paid, currency: "RWF" });
    expect((await syncTransaction("track-1")).status).toBe("amount_mismatch");
    expect(clientUpdates()).toEqual([]);
  });

  it("records failed payments without emailing anyone", async () => {
    pesapalSays({ status_code: 2, payment_status_description: "Failed", merchant_reference: "LG-comprehensive-1" });
    expect((await syncTransaction("track-1")).status).toBe("failed");
    expect(statusUpdates()).toEqual(["failed"]);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("is idempotent: a second confirmation changes nothing and sends no second email", async () => {
    transaction!.status = "completed";
    emailClaimed = false; // the first run already claimed the confirmation email
    pesapalSays(paid);
    expect((await syncTransaction("track-1")).status).toBe("completed");
    expect(statusUpdates()).toEqual([]);
    expect(clientUpdates()).toEqual([]);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("never downgrades a completed payment to failed or pending", async () => {
    transaction!.status = "completed";
    emailClaimed = false;
    pesapalSays({ status_code: 2, payment_status_description: "Failed", merchant_reference: "LG-comprehensive-1" });
    expect((await syncTransaction("track-1")).status).toBe("completed");
    expect(statusUpdates()).toEqual([]);
  });

  it("records a reversal of a completed payment and marks the client refunded", async () => {
    transaction!.status = "completed";
    pesapalSays({ status_code: 3, payment_status_description: "Reversed", merchant_reference: "LG-comprehensive-1" });
    expect((await syncTransaction("track-1")).status).toBe("reversed");
    expect(statusUpdates()).toEqual(["reversed"]);
    expect(clientUpdates()).toEqual(["refunded"]);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("fails loudly when the order is unknown", async () => {
    transaction = null;
    pesapalSays(paid);
    await expect(syncTransaction("track-unknown")).rejects.toThrow(/No transaction found/);
  });
});
