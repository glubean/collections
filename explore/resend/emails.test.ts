/**
 * Resend Emails — smoke tests.
 *
 * Verifies sending an email and listing recent emails.
 * Uses Resend's built-in test address (onboarding@resend.dev) as sender.
 *
 * Run:
 *   glubean run explore/resend
 */
import { test } from "@glubean/sdk";
import { resendApi } from "../../config/resend-api.ts";

export const sendEmail = test(
  { id: "resend-send", name: "Send a test email", tags: ["smoke"] },
  async ({ expect, log }) => {
    const result = await resendApi
      .post("emails", {
        json: {
          from: "Glubean Test <onboarding@resend.dev>",
          to: ["delivered@resend.dev"],
          subject: "Glubean smoke test",
          text: "This is an automated smoke test from glubean/collections.",
        },
      })
      .json<{ id: string }>();

    expect(result.id).toBeDefined();

    log(`Sent email: ${result.id}`);
  },
);

export const listEmails = test(
  { id: "resend-list", name: "List recent emails", tags: ["smoke"] },
  async ({ expect, log }) => {
    const result = await resendApi
      .get("emails")
      .json<{ data: { id: string; subject: string; created_at: string }[] }>();

    expect(result.data).toBeDefined();

    log(`${result.data.length} emails:`);
    for (const e of result.data.slice(0, 5)) {
      log(`  ${e.id} — "${e.subject}" (${e.created_at})`);
    }
  },
);
