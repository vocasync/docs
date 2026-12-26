---
title: Subtitle Base workflow
slug: subtitle-base
category: API workflows
order: 20
audience: public
updated: 2026-12-26
description: Transcription → alignment in one VocaSync bundle — frame-accurate timed cues in the source language, with no translation stage.
keywords: [subtitle base, timed cues, forced alignment, source language subtitles]
navTitle: Subtitle Base
search:
  title: Subtitle Base
  description: Transcription → alignment in one API bundle — timed cues in the source language, no translation.
  keywords: [subtitle base, workflow, bundle, timed cues, source language]
  sections: []
---

Frame-accurate timed cues in the language you recorded — no translation stage. Started through the API.

## What it chains

Subtitle Base runs two services back to back:

1. [Transcription](transcription.md) — speech recognition turns your audio into a transcript.
2. [Forced alignment](alignment.md) — that transcript is aligned back against the audio for word- and segment-level timings.

You get SRT, WebVTT and JSON in the source language, with the same alignment guarantee as running the services individually: every word in the transcript appears in the output, in order, with a timing.

## In the dashboard

New workflows start through the API (`POST /v1/workflows/subtitle-base`). The dashboard lists them under [Workflows](https://vocasync.io/projects/workflows), where each one has its own page to follow its stages. If you set `autoApprove` to `false`, a workflow waiting for you shows **Review in Studio**: correct the transcript there and choose **Approve & continue**.

In Studio, the same steps are **Start from audio**, then **Transcribe** and **Align**. See [Transcripts and alignment](studio/transcripts.md).

## When to use it instead of Subtitling

Use Subtitle Base when you are working monolingually — captions for the language you recorded in. Use [Subtitling](subtitling.md) when you need those cues translated as well; it is the same two stages plus translation, under one charge.

> [!NOTE]
> **Adding translation later**
>
> There is no upgrade path from a finished Subtitle Base run. If you know you need another language, run Subtitling instead — you will not pay for transcription and alignment twice.

## Transcript review

Set `autoApprove: false` to pause after transcription so you can correct recognition mistakes before alignment runs. Your corrections become the input to the alignment stage, so fixing a misheard name here fixes it in the cues.

A paused workflow waits as long as you need and is never auto-refunded. See [Subtitling](subtitling.md) for the full review flow, including how to approve over the API.

## Pricing & refunds

One upfront charge of {{price.subtitle_base_pounds}} per minute of source audio, with a one-minute minimum and per-minute rounding. If a stage fails terminally, the stages that completed are charged at their standard rates and the rest is refunded automatically.

## Languages

Source languages are limited to those the aligner supports, because both stages have to handle them. The [features page](https://vocasync.io/features) lists them, and [Forced alignment](alignment.md) has the details.
