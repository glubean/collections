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

## Project structure

```text
config/           shared HTTP clients (configure + auth)
explore/
  github/         GitHub REST API
  stripe/         Stripe API (test mode)
  openai/         OpenAI chat completions
  resend/         Resend email API
tests/            promoted tests (CI-ready)
```

## Learning first?

Check out the [Cookbook](https://github.com/glubean/cookbook) for pattern-focused
recipes that start from zero config.
