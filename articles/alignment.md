---
title: Forced alignment
slug: alignment
category: Services
order: 20
audience: public
updated: 2026-12-22
description: Deterministic word-level timestamps from your own transcript — VocaSync forced alignment with JSON, SRT, and WebVTT output.
keywords: [forced alignment, word-level timestamps, SRT, WebVTT, captions]
search:
  description: Deterministic word-level timestamps from your own transcript.
  keywords: [alignment, timestamps, timing, captions, subtitles]
  sections:
    - heading: Output formats
      description: JSON, SRT, and WebVTT with word- and segment-level timing.
      keywords: [json, srt, webvtt, vtt, format]
    - heading: In Studio
      description: Align a transcript or a script to its audio in Studio.
      keywords: [studio, align my audio to a script, word timings]
---

Precise, deterministic word-level timestamps that match your transcript exactly.

## What it does

Forced alignment takes an audio file *and* the transcript of what’s said in it, and produces the exact timing of every word and segment. Because you supply the transcript, the words in the output are guaranteed to match the words you put in — there’s no guessing.

> [!NOTE]
> **Alignment is not transcription**
>
> Alignment needs a transcript as input. If you don’t have one, run [transcription](transcription.md) first (or use the [Subtitling workflow](subtitling.md), which chains the two).

## Why deterministic alignment?

Unlike speech-to-text, which infers the words, forced alignment locks your known transcript to the acoustics. That makes it the most accurate way to get timings for content where you already have the script — your transcript in, the same transcript out, timestamped.

## Languages & file size

- Alignment supports **{{count.alignment_locales}}**.
- Long-form audio is supported, up to {{upload.alignment_mb}}MB per file ({{list.alignment_input_formats}}).

## Output formats

Every alignment produces a complete bundle:

- **JSON** — word- and segment-level timestamps for programmatic use.
- **SRT** — ready-to-use subtitles.
- **WebVTT** — captions for the web.

## In Studio

In the dashboard, alignment is a step on a Studio document. Use **Start from audio** to transcribe and then align, or **Align my audio to a script** when you already have the script; the price is on the **Align** button before you press it, and the free alignment allowance applies as it does over the API. See [Transcripts and alignment](studio/transcripts.md). For word timings on a narration you made in Studio, choose **Export with word timings**; see [Exports](studio/exports.md).

## Via the API

Submit alignment jobs with an [API key](api-keys.md) using presigned uploads for large audio. See the [API reference](https://vocasync.io/api-reference) for endpoints and schemas.
