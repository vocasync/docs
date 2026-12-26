---
title: Subtitling workflow
slug: subtitling
category: API workflows
order: 10
audience: public
updated: 2026-12-26
description: Transcription → alignment → translation in one VocaSync bundle, with optional transcript review, upfront pricing, and refund-on-failure.
keywords: [subtitling, subtitle workflow, transcription alignment translation, captions]
navTitle: Subtitling
search:
  description: Transcription → alignment → translation in one API bundle with upfront pricing.
  keywords: [subtitling, subtitles, workflow, bundle, captions, api]
  sections:
    - heading: In the dashboard
      description: Where API bundles show in the dashboard, and the same steps in Studio.
      keywords: [dashboard, workflows, studio, review in studio]
    - heading: Pricing & refunds
      description: Upfront per-minute pricing with refund-on-failure and expiry.
      keywords: [pricing, refund, expiry, per minute, bundle]
---

From raw audio to translated, timed subtitles in a single bundled pipeline, started through the API.

## What it chains

The Subtitling workflow runs three services back to back:

1. [Transcription](transcription.md) — speech-to-text from your audio.
2. [Forced alignment](alignment.md) — precise word- and segment-level timings.
3. [Translation](translation.md) — translated subtitles in your target language.

You upload audio once; the bundle produces timed, translated subtitles at the end.

## In the dashboard

New workflows start through the API (`POST /v1/workflows/subtitling`). The dashboard lists them under [Workflows](https://vocasync.io/projects/workflows), where each one has its own page to follow its stages.

In Studio, the same steps are **Start from audio**, then **Transcribe**, **Align** and **Translate**, each priced on its own button. See [Subtitles and translations](studio/subtitles.md).

## Transcript review

Set `autoApprove: false` to pause after transcription and correct the transcript before alignment and translation proceed. Catching recognition errors here keeps the timings and the translation clean — your corrections become the input to the alignment stage, so a misheard name is fixed everywhere downstream.

In the dashboard, open the workflow under Workflows and choose **Review in Studio**: correct the transcript against the audio there, then choose **Approve & continue**. To send it on unchanged, choose **Approve without changes** on the workflow’s page. Over the API it is three steps:

1. Subscribe to `pipeline.awaiting_review` — transcription is asynchronous, so this is what tells you the workflow is waiting.
2. `GET /v1/workflows/{pipelineGroupUuid}/transcript` to read it.
3. `POST /v1/workflows/{pipelineGroupUuid}/approve` to resume, optionally with an `editedTranscript`.

> [!NOTE]
> **A paused workflow waits**
>
> There is no deadline. A bundle awaiting your review is never swept or auto-refunded, and you are not charged again when you approve it.

## Pricing & refunds

The bundle is priced upfront per minute of audio, at one rate covering all three stages. Register-aware translation is included rather than sold as an upgrade.

> [!TIP]
> **Refund-on-failure protection**
>
> You’re charged upfront on the estimated duration. If a stage fails, the bundle stops: the stages that finished are charged at their standalone rates, and the rest goes back to your balance. A bundle still running {{billing.bundle_expiry_days}} days after it started is refunded the same way. A bundle waiting for your review isn’t expired while it waits.

See [pricing](https://vocasync.io/pricing) for current per-minute rates, and the [workflows overview](https://vocasync.io/workflows) for how bundles compare.

## Related bundles

Don’t need every stage? Two lighter bundles cover the common cases:

- **Subtitle Base** — transcription + alignment (no translation). {{price.subtitle_base_pounds}} / min.
- **Quick Translate** — transcription + translation (no alignment). {{price.quick_translate_pounds}} / min.

> [!NOTE]
> **Which one?**
>
> Quick Translate skips forced alignment, so its cue timings come from speech recognition — segment-accurate rather than frame-accurate, and fewer, longer cues. Use the full Subtitling workflow when frame accuracy matters.

## Via the API

Start a subtitling workflow with `POST /v1/workflows/subtitling`, using an [API key](api-keys.md) and presigned uploads. Track progress with [webhooks](webhooks.md). See the [API reference](https://vocasync.io/api-reference) for the workflow endpoints.
