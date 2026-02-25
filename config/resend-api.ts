import { configure } from "@glubean/sdk";

/**
 * Pre-configured HTTP client for the Resend email API.
 * Requires RESEND_API_KEY in .env.secrets.
 */
export const { http: resendApi } = configure({
  secrets: { apiKey: "RESEND_API_KEY" },
  http: {
    prefixUrl: "RESEND_API",
    headers: {
      Authorization: "Bearer {{RESEND_API_KEY}}",
      "Content-Type": "application/json",
    },
  },
});
