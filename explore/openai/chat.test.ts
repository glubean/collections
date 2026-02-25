/**
 * OpenAI Chat — smoke test.
 *
 * Verifies a basic chat completion request (non-streaming).
 *
 * Run:
 *   glubean run explore/openai
 */
import { test } from "@glubean/sdk";
import { openaiApi } from "../../config/openai-api.ts";

export const chatCompletion = test(
  { id: "openai-chat", name: "Chat completion", tags: ["smoke"] },
  async ({ expect, log }) => {
    const result = await openaiApi
      .post("v1/chat/completions", {
        json: {
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "Reply in one sentence." },
            { role: "user", content: "What is API testing?" },
          ],
          max_tokens: 100,
        },
      })
      .json<{
        id: string;
        choices: { message: { role: string; content: string } }[];
        usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
      }>();

    expect(result.id).toMatch(/^chatcmpl-/);
    expect(result.choices.length).toBeGreaterThan(0);
    expect(result.choices[0].message.content.length).toBeGreaterThan(0);

    log(`Model response: ${result.choices[0].message.content}`);
    log(`Tokens: ${result.usage.prompt_tokens} prompt + ${result.usage.completion_tokens} completion = ${result.usage.total_tokens} total`);
  },
);
