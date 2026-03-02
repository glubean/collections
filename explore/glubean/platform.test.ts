/**
 * Glubean Open Platform — explore tests.
 *
 * Read-only smoke tests against the Open Platform API.
 * Verifies authentication, run listing, and run detail retrieval.
 *
 * Run:
 *   glubean run explore/glubean
 */
import { test } from "@glubean/sdk";
import { glubeanApi } from "../../config/glubean-api.ts";
import type { PaginatedRuns, Run, WhoamiResponse } from "../../types/glubean.ts";

export const whoami = test(
  { id: "glubean-whoami", name: "Verify auth context", tags: ["smoke"] },
  async ({ expect, log }) => {
    const me = await glubeanApi
      .get("open/v1/whoami")
      .json<WhoamiResponse>();

    expect(me.kind).toBe("project_token", "should auth as project token");
    expect(me.projectId).toBeDefined("should have projectId");

    log(`Authenticated as ${me.kind} for project "${me.projectName}"`);
  },
);

export const listRuns = test(
  { id: "glubean-list-runs", name: "List project runs", tags: ["smoke"] },
  async ({ expect, log }) => {
    const me = await glubeanApi
      .get("open/v1/whoami")
      .json<WhoamiResponse>();

    const result = await glubeanApi
      .get("open/v1/runs", {
        searchParams: { projectId: me.projectId!, limit: "5" },
      })
      .json<PaginatedRuns>();

    expect(result.runs).toBeDefined("should return runs array");
    expect(result.total).toBeGreaterThanOrEqual(0);
    expect(result.page).toBe(1);

    log(`${result.total} total runs (showing ${result.runs.length}):`);
    for (const r of result.runs) {
      log(`  ${r.runId} — ${r.status} (${r.source ?? "unknown"})`);
    }
  },
);

export const getRunDetail = test(
  { id: "glubean-run-detail", name: "Get run detail", tags: ["smoke"] },
  async ({ expect, log }) => {
    const me = await glubeanApi
      .get("open/v1/whoami")
      .json<WhoamiResponse>();

    const { runs } = await glubeanApi
      .get("open/v1/runs", {
        searchParams: { projectId: me.projectId!, limit: "1" },
      })
      .json<PaginatedRuns>();

    if (runs.length === 0) {
      log("No runs found — skipping detail check");
      return;
    }

    const run = await glubeanApi
      .get(`open/v1/runs/${runs[0].runId}`)
      .json<Run>();

    expect(run.runId).toBe(runs[0].runId);
    expect(run.status).toBeDefined();

    log(`Run ${run.runId}:`);
    log(`  Status: ${run.status}`);
    log(`  Source: ${run.source ?? "unknown"}`);
    if (run.summary) {
      log(`  Tests: ${run.summary.passed}/${run.summary.total} passed`);
      if (run.summary.durationMs) {
        log(`  Duration: ${run.summary.durationMs}ms`);
      }
    }
  },
);
