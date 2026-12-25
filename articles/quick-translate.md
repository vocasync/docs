---
title: Quick Translate workflow
slug: quick-translate
category: API workflows
order: 30
audience: public
updated: 2026-12-22
description: Transcription → translation in one VocaSync bundle — translated subtitles without forced alignment, with segment-accurate timings.
keywords: [quick translate, translated subtitles, no alignment, segment timings]
navTitle: Quick Translate
search:
  title: Quick Translate
  description: Transcription → translation in one API bundle — translated subtitles without forced alignment.
  keywords: [quick translate, workflow, bundle, segment accurate, no alignment]
  sections: []
---

Translated subtitles without forced alignment — faster and cheaper, with looser timings. Started through the API.

## What it chains

Quick Translate runs two services back to back:

1. [Transcription](transcription.md) — speech recognition produces a transcript with segment timings.
2. [Translation](translation.md) — those segments are translated as continuous discourse and redistributed across the same cues.

## In the dashboard

New workflows start through the API (`POST /v1/workflows/quick-translate`). The dashboard lists them under [Workflows](https://vocasync.io/projects/workflows), where each one has its own page to follow its stages. If you set `autoApprove` to `false`, a workflow waiting for you shows **Review in Studio**: correct the transcript there and choose **Approve & continue**.

In Studio, the same steps are **Start from audio**, then **Transcribe** and **Translate**, without aligning. See [Subtitles and translations](studio/subtitles.md).

## Segment-accurate, not frame-accurate

This is the difference that matters, and the reason it costs less than [Subtitling](subtitling.md).

Skipping forced alignment means cue timings come from speech recognition rather than from the aligner. They are measured against your audio, not invented — but they are coarser, and you get fewer, longer cues. The same ten-minute recording produced 171 cues through Subtitling and 28 through Quick Translate.

> [!NOTE]
> **Choosing between them**
>
> Use Quick Translate for drafts, internal review, rough cuts and searchable transcripts. Use Subtitling when the cues go on screen and the timing has to be tight.

Cue start and end times are copied verbatim from the source and are never taken from model output. Word-level timings are not emitted: translated words have no audio of their own, so any per-word timestamp for them would be fabricated.

## Transcript review

Set `autoApprove: false` to pause after transcription and correct the transcript before it is translated — worth doing when names or jargon matter, since a recognition error becomes a translation error. A paused workflow waits indefinitely and is never auto-refunded.

## Pricing & refunds

One upfront charge of {{price.quick_translate_pounds}} per minute of source audio, with a one-minute minimum and per-minute rounding. Register and reading-speed limits are included, not upgrades. If a stage fails terminally, what completed is charged at standard rates and the rest is refunded.

## Languages

Source languages are the aligner-supported set, the same as Subtitling. Targets are the wider translation set — see [Translation](translation.md).
