/**
 * Glubean Open Platform API types.
 *
 * Shared response/request types for all glubean tests.
 * Based on the Open V1 API controllers.
 */

// ── Auth ────────────────────────────────────────────────────────────

/** GET /open/v1/whoami */
export interface WhoamiResponse {
  kind: string;
  projectId?: string;
  projectName?: string;
  scopes?: string[];
  userId?: string;
}

// ── Runs ────────────────────────────────────────────────────────────

export interface TestResult {
  testId: string;
  testName: string;
  success: boolean;
  durationMs?: number;
}

export interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  durationMs?: number;
  testResults?: TestResult[];
}

export interface Run {
  runId: string;
  projectId?: string;
  status: string;
  source?: string;
  summary?: RunSummary;
  failureClass?: string;
  failureMessage?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

/** GET /open/v1/runs */
export interface PaginatedRuns {
  runs: Run[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ── Events ──────────────────────────────────────────────────────────

export interface RunEvent {
  runId: string;
  taskId?: string;
  seq: number;
  ts: string;
  type: string;
  redacted?: boolean;
  payload?: unknown;
}

/** GET /open/v1/runs/:id/events */
export interface PaginatedEvents {
  events: RunEvent[];
  nextCursor?: number;
  hasMore: boolean;
}

/** GET /open/v1/runs/:id/events/counts */
export type EventCounts = Record<string, number>;

// ── CLI Run Ingestion ───────────────────────────────────────────────

export interface CliRunTestEvent {
  type: string;
  ts: string;
  payload?: unknown;
}

export interface CliRunTestPayload {
  testId: string;
  testName: string;
  success: boolean;
  durationMs: number;
  tags?: string[];
  events?: CliRunTestEvent[];
}

export interface CliRunIngestSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  durationMs: number;
}

/** POST /open/v1/cli-runs request body */
export interface CliRunIngestRequestBody {
  runAt: string;
  projectId?: string;
  source?: string;
  clientVersion?: string;
  environment?: string;
  gitRef?: string;
  commitSha?: string;
  summary: CliRunIngestSummary;
  tests: CliRunTestPayload[];
}

/** POST /open/v1/cli-runs response */
export interface CliRunIngestResponse {
  runId: string;
  url: string;
}

// ── Artifacts ───────────────────────────────────────────────────────

/** POST /open/v1/cli-runs/:runId/artifacts/upload-url request body */
export interface ArtifactUploadUrlRequestBody {
  key?: string;
}

/** POST /open/v1/cli-runs/:runId/artifacts/upload-url response */
export interface ArtifactUploadUrlResponse {
  signedUrl: string;
  archiveKey: string;
}

/** POST /open/v1/cli-runs/:runId/artifacts/complete request body */
export interface ArtifactCompleteRequestBody {
  archiveKey: string;
}

/** POST /open/v1/cli-runs/:runId/artifacts/complete response */
export interface ArtifactCompleteResponse {
  count: number;
}

/** GET /open/v1/cli-runs/:runId/artifacts item */
export interface Artifact {
  artifactId: string;
  name: string;
  artifactType: string;
  mimeType: string;
  sizeBytes?: number;
  downloadUrl: string;
}
