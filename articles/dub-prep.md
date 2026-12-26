---
title: Dub-Prep workflow
slug: dub-prep
category: API workflows
order: 40
audience: public
updated: 2026-12-26
description: Synthesis → alignment in one VocaSync bundle — generate narration and get word-level timings for dubbing, with upfront pricing.
keywords: [dub-prep, dubbing, synthesis alignment, narration timings]
navTitle: Dub-Prep
search:
  description: Synthesis → alignment in one API bundle — narration plus word-level timings.
  keywords: [dub-prep, dubbing, workflow, bundle, narration]
  sections:
    - heading: Voice & language
      description: Voice choice and the language rules for dub-prep.
      keywords: [voice, language, language required, "422"]
---

Generate narration and get the word-level timings to sync it — in one bundle, started through the API.

## What it chains

Dub-Prep runs two services back to back:

1. [Speech synthesis](synthesis.md) — render your script as spoken audio.
2. [Forced alignment](alignment.md) — word- and segment-level timings for the audio just generated.

The result is narration plus a precise timing map — everything you need to line speech up against video for dubbing.

## In the dashboard

New workflows start through the API (`POST /v1/workflows/dub-prep`). The dashboard lists them under [Workflows](https://vocasync.io/projects/workflows), where each one has its own page to follow its stages.

In Studio, the same result is a narration you export with **Export with word timings**. See [Exports](studio/exports.md).

## Quality tiers & estimation

The bundle is priced per minute in two tiers:

- **Standard** — {{price.dub_prep_standard_pounds}} per minute, standard synthesis quality.
- **High Fidelity** — {{price.dub_prep_high_fidelity_pounds}} per minute, richer synthesis quality.

> [!NOTE]
> **Estimated from your text**
>
> Because you provide text rather than existing audio, the duration is estimated from character count to price the bundle upfront. If a stage fails, the bundle stops: the stages that finished are charged at their standalone rates, and the rest goes back to your balance.

## Voice & language

- Any catalogue voice works; the default is used when you don’t name one. List them with [the voice catalogue endpoint](synthesis.md#voice-catalogue-endpoint). Legacy voice names are still mapped for now; see [migrating from the legacy voice names](synthesis.md#migrating-from-the-legacy-voice-names).
- If you omit `language`, it is detected from the text. Short text can’t be detected, so it is rejected with a 422 `VALIDATION_ERROR` whose `details.code` is `LANGUAGE_REQUIRED` — pass `language` explicitly.
- The language, declared or detected, must be one alignment supports; otherwise the request is rejected upfront rather than charged.

## Via the API

Start a Dub-Prep workflow with `POST /v1/workflows/dub-prep` and an [API key](api-keys.md), and follow progress with [webhooks](webhooks.md). See the [API reference](https://vocasync.io/api-reference) for the workflow endpoints, and the [workflows overview](https://vocasync.io/workflows) for how bundles compare.
