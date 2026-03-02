/**
 * Glubean Open Platform — production tests.
 *
 * CI-driven tests that verify the full lifecycle:
 * auth → ingest a CLI run → list → detail → events.
 *
 * These tests create data in the project (intentional — feeds analytics).
 *
 * Run:
 *   glubean run tests --upload
 */
import { test } from "@glubean/sdk";
import { glubeanApi } from "../config/glubean-api.ts";
import type {
  CliRunIngestRequestBody,
  CliRunIngestResponse,
  EventCounts,
  PaginatedEvents,
  PaginatedRuns,
  Run,
  WhoamiResponse,
} from "../types/glubean.ts";

// Shared state across tests (glubean executes tests in file order)
let projectId: string;
let ingestedRunId: string;

export const whoami = test(
  { id: "platform-whoami", name: "Verify auth context", tags: ["smoke", "platform"] },
  async ({ expect, log }) => {
    const me = await glubeanApi
      .get("open/v1/whoami")
      .json<WhoamiResponse>();

    expect(me.kind).toBe("project_token", "should auth as project token");
    expect(me.projectId).toBeDefined("should have projectId");

    projectId = me.projectId!;

    log(`Authenticated as ${me.kind} for project "${me.projectName}"`);
    if (me.scopes) {
      log(`  Scopes: [${me.scopes.join(", ")}]`);
    }
  },
);

export const ingestRun = test(
  { id: "platform-ingest-run", name: "Ingest a CLI run", tags: ["platform"] },
  async ({ expect, log }) => {
    const now = new Date().toISOString();

    const body: CliRunIngestRequestBody = {
      runAt: now,
      source: "ci",
      clientVersion: "collections-test",
      summary: {
        total: 2,
        passed: 2,
        failed: 0,
        skipped: 0,
        durationMs: 1200,
      },
      tests: [
        {
          testId: "smoke-a",
          testName: "Smoke test A",
          success: true,
          durationMs: 500,
          tags: ["smoke"],
          events: [
            { type: "log", ts: now, payload: { message: "Test A passed" } },
          ],
        },
        {
          testId: "smoke-b",
          testName: "Smoke test B",
          success: true,
          durationMs: 700,
          tags: ["smoke"],
          events: [
            { type: "log", ts: now, payload: { message: "Test B passed" } },
          ],
        },
      ],
    };

    const result = await glubeanApi
      .post("open/v1/cli-runs", { json: body })
      .json<CliRunIngestResponse>();

    expect(result.runId).toBeDefined("should return runId");
    expect(result.url).toBeDefined("should return dashboard URL");

    ingestedRunId = result.runId;

    log(`Ingested run: ${result.runId}`);
    log(`  Dashboard: ${result.url}`);
  },
);

export const listRuns = test(
  { id: "platform-list-runs", name: "Verify ingested run appears in list", tags: ["platform"] },
  async ({ expect, log }) => {
    const result = await glubeanApi
      .get("open/v1/runs", {
        searchParams: { projectId, limit: "10" },
      })
      .json<PaginatedRuns>();

    expect(result.total).toBeGreaterThan(0, "should have at least one run");

    const found = result.runs.find((r) => r.runId === ingestedRunId);
    expect(found).toBeDefined("ingested run should appear in list");

    log(`${result.total} total runs, ingested run found: ${!!found}`);
    if (found) {
      log(`  Status: ${found.status}, Source: ${found.source}`);
    }
  },
);

export const getRunDetail = test(
  { id: "platform-run-detail", name: "Get ingested run detail", tags: ["platform"] },
  async ({ expect, log }) => {
    const run = await glubeanApi
      .get(`open/v1/runs/${ingestedRunId}`)
      .json<Run>();

    expect(run.runId).toBe(ingestedRunId);
    expect(run.status).toBeDefined("should have status");

    log(`Run ${run.runId}: ${run.status}`);
    if (run.summary) {
      log(`  Tests: ${run.summary.passed}/${run.summary.total} passed`);
      if (run.summary.testResults) {
        for (const t of run.summary.testResults) {
          log(`    ${t.testId}: ${t.success ? "passed" : "failed"}`);
        }
      }
    }
  },
);

export const getRunEvents = test(
  { id: "platform-run-events", name: "Get run events", tags: ["platform"] },
  async ({ expect, log }) => {
    const result = await glubeanApi
      .get(`open/v1/runs/${ingestedRunId}/events`, {
        searchParams: { limit: "50" },
      })
      .json<PaginatedEvents>();

    expect(result.events).toBeDefined("should return events array");

    log(`${result.events.length} events (hasMore: ${result.hasMore}):`);
    const typeCounts: Record<string, number> = {};
    for (const e of result.events) {
      typeCounts[e.type] = (typeCounts[e.type] ?? 0) + 1;
    }
    for (const [type, count] of Object.entries(typeCounts)) {
      log(`  ${type}: ${count}`);
    }
  },
);

export const getEventCounts = test(
  { id: "platform-event-counts", name: "Get event count summary", tags: ["platform"] },
  async ({ expect, log }) => {
    const counts = await glubeanApi
      .get(`open/v1/runs/${ingestedRunId}/events/counts`)
      .json<EventCounts>();

    expect(counts).toBeDefined("should return counts object");

    log("Event counts:");
    for (const [type, count] of Object.entries(counts)) {
      log(`  ${type}: ${count}`);
    }
  },
);
