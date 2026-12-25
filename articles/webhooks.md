---
title: Webhooks
slug: webhooks
category: Developers
order: 20
audience: public
updated: 2026-12-22
description: Subscribe to VocaSync job and pipeline events, filter what you receive, and verify HMAC signatures on delivery.
keywords: [webhooks, HMAC, signature verification, events, whsec_]
search:
  description: Subscribe to job and pipeline events and verify HMAC signatures.
  keywords: [webhooks, events, hmac, signature, whsec_]
  sections:
    - heading: Verifying signatures
      description: Confirm payloads with the whsec_ signing secret.
      keywords: [verify, signature, hmac, secret]
    - heading: Studio work sends no webhooks
      description: Work started in Studio never sends a webhook.
      keywords: [studio, no webhook, missing webhook]
---

Get notified the moment a job or pipeline changes state — no polling required.

## What you can subscribe to

Add a `webhook` object (a URL and, if you like, the events you want) to the API request that starts a job or a workflow, and events are delivered to that URL as the work progresses. Webhooks belong to requests made with an API key. Events cover both individual jobs and bundled pipelines:

- **Job events** — stage transitions and terminal states (completed / failed).
- **Pipeline events** — completed, partially failed, or expired bundles, plus `pipeline.awaiting_review` when a workflow pauses for you to approve the transcript.

> [!NOTE]
> **If you use the review pause**
>
> `pipeline.awaiting_review` is the only signal that a workflow is waiting on you — there is nothing to poll for and the bundle is never auto-refunded while it waits. It is included by default when you subscribe to pipeline events.

You can filter which events each webhook receives, so you only get the notifications you care about.

## Verifying signatures

Each API key comes with its own signing secret (prefixed `whsec_`), shown once when you create the key. To get a new one, rotate it from **Settings**, **API Keys**: the new secret is shown once, and the old one stops working at once. A key made before signing secrets existed has none until you rotate it. Deliveries for a job or workflow are signed with the secret of the key that started it. VocaSync signs every delivery with HMAC so you can confirm a payload genuinely came from us and wasn’t tampered with in transit. Each payload also carries a digest you can check.

> [!WARNING]
> **Always verify before acting**
>
> Treat the signing secret like a password and verify the signature on every request before trusting the payload. The exact header names and verification steps are in the [API reference](https://vocasync.io/api-reference).

## Delivery & retries

Deliveries are tracked, and failed attempts are retried automatically. Make your endpoint idempotent — the same event may be delivered more than once — by de-duplicating on the event identifier.

## Studio work sends no webhooks

Work started in [Studio](studio.md) never sends a webhook: takes, transcriptions, alignments, translations and exports made in a Studio document have no webhook, even though their runs are listed by `GET /v1/projects`. Studio shows their progress in the document itself.

## Related

- [API keys & authentication](api-keys.md) — create keys to submit the jobs you’ll get webhooks for.
- [API reference](https://vocasync.io/api-reference) — webhook payload schemas and signature details.
