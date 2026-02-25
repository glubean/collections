import { configure } from "@glubean/sdk";

/**
 * Pre-configured HTTP client for the OpenAI API.
 * Requires OPENAI_API_KEY in .env.secrets.
 */
export const { http: openaiApi } = configure({
  secrets: { apiKey: "OPENAI_API_KEY" },
  http: {
    prefixUrl: "OPENAI_API",
    headers: {
      Authorization: "Bearer {{OPENAI_API_KEY}}",
      "Content-Type": "application/json",
    },
  },
});
