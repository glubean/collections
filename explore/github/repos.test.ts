/**
 * GitHub Repos — smoke tests.
 *
 * Verifies basic repo list and get operations using a personal access token.
 *
 * Run:
 *   glubean run explore/github
 */
import { test } from "@glubean/sdk";
import { githubApi } from "../../config/github-api.ts";

export const listRepos = test(
  { id: "gh-list-repos", name: "List authenticated user repos", tags: ["smoke"] },
  async ({ expect, log }) => {
    const repos = await githubApi
      .get("user/repos", { searchParams: { per_page: "5", sort: "updated" } })
      .json<{ id: number; full_name: string }[]>();

    expect(repos.length).toBeGreaterThan(0);

    log(`${repos.length} repos (showing up to 5):`);
    for (const r of repos) {
      log(`  ${r.full_name}`);
    }
  },
);

export const getRepo = test(
  { id: "gh-get-repo", name: "Get a public repo", tags: ["smoke"] },
  async ({ expect, log }) => {
    const repo = await githubApi
      .get("repos/denoland/deno")
      .json<{ full_name: string; stargazers_count: number; language: string }>();

    expect(repo.full_name).toBe("denoland/deno");
    expect(repo.stargazers_count).toBeGreaterThan(0);
    expect(repo.language).toBeDefined();

    log(`${repo.full_name} — ${repo.stargazers_count} stars, ${repo.language}`);
  },
);
