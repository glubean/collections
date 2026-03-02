/**
 * Glubean Artifacts — production tests.
 *
 * CI-driven tests that verify the artifact lifecycle:
 * get upload URL → upload → complete → list → download.
 *
 * Self-contained: creates its own run to attach artifacts to.
 *
 * Run:
 *   glubean run tests --upload
 */
import { test } from "@glubean/sdk";
import { glubeanApi } from "../config/glubean-api.ts";
import type {
  Artifact,
  ArtifactCompleteRequestBody,
  ArtifactCompleteResponse,
  ArtifactUploadUrlRequestBody,
  ArtifactUploadUrlResponse,
  CliRunIngestRequestBody,
  CliRunIngestResponse,
} from "../types/glubean.ts";

// Shared state across tests (glubean executes tests in file order)
let runId: string;
let archiveKey: string;
let signedUploadUrl: string;

export const createRunForArtifacts = test(
  { id: "artifact-setup-run", name: "Create run for artifact tests", tags: ["artifact"] },
  async ({ expect, log }) => {
    const now = new Date().toISOString();

    const body: CliRunIngestRequestBody = {
      runAt: now,
      source: "ci",
      clientVersion: "collections-artifact-test",
      summary: {
        total: 1,
        passed: 1,
        failed: 0,
        skipped: 0,
        durationMs: 100,
      },
      tests: [
        {
          testId: "artifact-holder",
          testName: "Artifact holder test",
          success: true,
          durationMs: 100,
          tags: ["artifact"],
        },
      ],
    };

    const result = await glubeanApi
      .post("open/v1/cli-runs", { json: body })
      .json<CliRunIngestResponse>();

    expect(result.runId).toBeDefined();
    runId = result.runId;

    log(`Created run for artifacts: ${runId}`);
  },
);

export const getUploadUrl = test(
  { id: "artifact-upload-url", name: "Get artifact upload URL", tags: ["artifact"] },
  async ({ expect, log }) => {
    const body: ArtifactUploadUrlRequestBody = { key: "test-report.json" };

    const result = await glubeanApi
      .post(`open/v1/cli-runs/${runId}/artifacts/upload-url`, { json: body })
      .json<ArtifactUploadUrlResponse>();

    expect(result.signedUrl).toBeDefined("should return signed URL");
    expect(result.archiveKey).toBeDefined("should return archive key");

    signedUploadUrl = result.signedUrl;
    archiveKey = result.archiveKey;

    log(`Upload URL obtained for key: ${result.archiveKey}`);
  },
);

export const uploadAndComplete = test(
  { id: "artifact-upload-complete", name: "Upload artifact and complete", tags: ["artifact"] },
  async ({ expect, log }) => {
    const payload = JSON.stringify({
      type: "test-report",
      generatedAt: new Date().toISOString(),
      summary: "Collections artifact test",
    });

    const uploadRes = await fetch(signedUploadUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });

    expect(uploadRes.ok).toBe(true, `upload should succeed (got ${uploadRes.status})`);

    log(`Uploaded ${payload.length} bytes to signed URL`);

    const completeBody: ArtifactCompleteRequestBody = { archiveKey };

    const completeRes = await glubeanApi
      .post(`open/v1/cli-runs/${runId}/artifacts/complete`, { json: completeBody })
      .json<ArtifactCompleteResponse>();

    expect(completeRes.count).toBeDefined("should return artifact count");

    log(`Artifact complete: ${completeRes.count} artifact(s) indexed`);
  },
);

export const listArtifacts = test(
  { id: "artifact-list", name: "List and verify artifacts", tags: ["artifact"] },
  async ({ expect, log }) => {
    const artifacts = await glubeanApi
      .get(`open/v1/cli-runs/${runId}/artifacts`)
      .json<Artifact[]>();

    expect(artifacts).toBeDefined("should return artifacts array");
    expect(artifacts.length).toBeGreaterThan(0, "should have at least one artifact");

    log(`${artifacts.length} artifact(s):`);
    for (const a of artifacts) {
      log(`  ${a.name} (${a.artifactType}, ${a.mimeType})`);

      const headRes = await fetch(a.downloadUrl, { method: "HEAD" });
      expect(headRes.ok).toBe(true, `download URL for ${a.name} should be accessible`);
      log(`    Download URL: accessible (${headRes.status})`);
    }
  },
);
