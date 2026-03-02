# Glubean Collections

Production-ready, forkable API test suites for
[Glubean](https://glubean.com).

Each directory under `explore/` is a self-contained collection for one API.
Fork the repo, add your keys, and run.

## APIs

| API                        | Directory                          | Auth              |
| -------------------------- | ---------------------------------- | ----------------- |
| [GitHub](https://docs.github.com/rest) | [`explore/github`](explore/github) | PAT               |
| [Stripe](https://stripe.com/docs/api) | [`explore/stripe`](explore/stripe) | Secret key (test) |
| [OpenAI](https://platform.openai.com/docs/api-reference) | [`explore/openai`](explore/openai) | API key           |
| [Resend](https://resend.com/docs/api-reference) | [`explore/resend`](explore/resend) | API key           |
| [Glubean](https://glubean.com/docs) | [`explore/glubean`](explore/glubean) / [`tests/`](tests/) | Project token |

## Quick start

1. Clone and open in VS Code (with the
   [Glubean extension](https://marketplace.visualstudio.com/items?itemName=glubean.glubean)):

   ```bash
   git clone https://github.com/glubean/collections
   cd collections
   ```

2. Copy `.env.example` to `.env.secrets` and fill in your keys:

   ```bash
   cp .env.example .env.secrets
   ```

3. Click **▶** next to any test, or run from the terminal:

   ```bash
   glubean run explore/github
   ```

## Run all

```bash
deno task explore:all
```

## Glubean Platform Tests

The `tests/` directory contains CI-driven production tests for the
Glubean Open Platform API. These tests exercise the full lifecycle:
auth, run ingestion, event retrieval, and artifact upload/download.

```bash
# Run locally
deno task test

# Run and upload results to dashboard
deno task test:upload
```

The `explore/glubean/` directory has read-only smoke tests for learning the API
(whoami, list runs, run detail). They don't create any data.

A GitHub Actions cron runs `tests/` every hour, uploading results with `--upload`.
This builds up time-series data in the dashboard for analytics dogfooding.

## Project structure

```text
config/           shared HTTP clients (configure + auth)
types/            shared API response/request types
explore/
  github/         GitHub REST API
  stripe/         Stripe API (test mode)
  openai/         OpenAI chat completions
  resend/         Resend email API
  glubean/        Glubean Open Platform (read-only smoke tests)
tests/
  platform.test.ts    run ingestion + listing + events
  artifacts.test.ts   artifact upload/download lifecycle
```

## Learning first?

Check out the [Cookbook](https://github.com/glubean/cookbook) for pattern-focused
recipes that start from zero config.
