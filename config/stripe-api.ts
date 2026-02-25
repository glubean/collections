import { configure } from "@glubean/sdk";

/**
 * Pre-configured HTTP client for the Stripe API (test mode).
 * Requires STRIPE_SECRET_KEY in .env.secrets.
 */
export const { http: stripeApi } = configure({
  secrets: { secretKey: "STRIPE_SECRET_KEY" },
  http: {
    prefixUrl: "STRIPE_API",
    headers: {
      Authorization: "Bearer {{STRIPE_SECRET_KEY}}",
    },
  },
});
