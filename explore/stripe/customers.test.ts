/**
 * Stripe Customers — smoke tests.
 *
 * Verifies basic customer list and create operations using a test-mode key.
 *
 * Run:
 *   glubean run explore/stripe
 */
import { test } from "@glubean/sdk";
import { stripeApi } from "../../config/stripe-api.ts";

export const listCustomers = test(
  { id: "stripe-list-customers", name: "List customers", tags: ["smoke"] },
  async ({ expect, log }) => {
    const result = await stripeApi
      .get("v1/customers", { searchParams: { limit: "3" } })
      .json<{ data: { id: string; email: string | null }[]; has_more: boolean }>();

    expect(result.data).toBeDefined();

    log(`${result.data.length} customers (has_more: ${result.has_more}):`);
    for (const c of result.data) {
      log(`  ${c.id} — ${c.email ?? "(no email)"}`);
    }
  },
);

export const createCustomer = test(
  { id: "stripe-create-customer", name: "Create a test customer", tags: ["smoke"] },
  async ({ expect, log }) => {
    const customer = await stripeApi
      .post("v1/customers", {
        body: new URLSearchParams({
          name: "Glubean Smoke Test",
          email: "smoke@glubean.test",
          "metadata[source]": "glubean-collections",
        }),
      })
      .json<{ id: string; name: string; email: string }>();

    expect(customer.id).toMatch(/^cus_/);
    expect(customer.name).toBe("Glubean Smoke Test");
    expect(customer.email).toBe("smoke@glubean.test");

    log(`Created: ${customer.id} — ${customer.name} <${customer.email}>`);

    await stripeApi.delete(`v1/customers/${customer.id}`).json();
    log(`Cleaned up: ${customer.id}`);
  },
);
