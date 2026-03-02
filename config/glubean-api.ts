import { configure } from "@glubean/sdk";

/**
 * Pre-configured HTTP client for the glubean Open Platform API.
 * Requires GLUBEAN_TOKEN in .env.secrets.
 */
export const { http: glubeanApi } = configure({
  secrets: { token: "GLUBEAN_TOKEN" },
  http: {
    prefixUrl: "GLUBEAN_API",
    headers: {
      Authorization: "Bearer {{GLUBEAN_TOKEN}}",
      "Content-Type": "application/json",
    },
  },
});
