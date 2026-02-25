import { configure } from "@glubean/sdk";

/**
 * Pre-configured HTTP client for the GitHub REST API.
 * Requires GITHUB_TOKEN in .env.secrets.
 */
export const { http: githubApi } = configure({
  secrets: { token: "GITHUB_TOKEN" },
  http: {
    prefixUrl: "GITHUB_API",
    headers: {
      Authorization: "Bearer {{GITHUB_TOKEN}}",
      Accept: "application/vnd.github+json",
    },
  },
});
