---
title: Transcription
slug: transcription
category: Services
order: 30
audience: public
updated: 2026-12-22
description: Speech-to-text across {{count.transcription_languages}} languages, with transcript review before a linked alignment. VocaSync transcription guide.
keywords: [transcription, ASR, speech to text, transcript review]
search:
  description: Speech-to-text across {{count.transcription_languages}} languages with transcript review.
  keywords: [transcription, asr, speech to text]
  sections:
    - heading: Transcript review before alignment
      description: Pause a workflow to correct the transcript before alignment runs.
      keywords: [review, edit transcript, correct, pause]
    - heading: In Studio
      description: Start from audio in Studio and transcribe it.
      keywords: [studio, start from audio, transcribe]
---

Turn spoken audio into text with speech recognition across {{count.transcription_languages}} languages.

## What it does

Transcription (automatic speech recognition) listens to your audio and produces a text transcript with segment-level timestamps. It’s the right starting point when you *don’t* already have a script for your audio.

## Engine & languages

- Built on production speech recognition, with support for **{{count.transcription_languages}} languages**.
- **Auto-detect** the spoken language, or set it explicitly for best accuracy.
- Files up to {{upload.transcription_mb}}MB are supported ({{list.transcription_input_formats}}).

## Improving accuracy

You can supply an optional transcription prompt — context such as names, acronyms, or domain terms — to nudge recognition toward the right spelling and vocabulary for your content. The prompt is an API option; Studio’s transcription has no prompt field.

## Output formats

- **TXT** — plain text transcript.
- **JSON** — transcript with segment-level timestamps.

## Transcript review before alignment

Recognition is never perfect. When transcription feeds a linked [alignment](alignment.md) — as in the [Subtitling workflow](subtitling.md) — you can pause to review and correct the transcript before alignment runs. In the dashboard, a paused workflow’s **Review in Studio** opens the transcript in Studio; correct it against the audio, then choose **Approve & continue**.

> [!TIP]
> **Correct once, gain everywhere**
>
> Fixing the transcript at the review step means the alignment, and any downstream translation, all build on clean text.

## In Studio

In the dashboard, choose **Start from audio** in New project, add your audio and press **Transcribe** (the price is on the button). The transcript lands in the document, where you can name speakers, correct it against the audio, then align and translate it. A finished transcription project from the API opens in Studio with **Open in Studio** on its details page. See [Transcripts and alignment](studio/transcripts.md).

## Via the API

Transcribe from your own code with an [API key](api-keys.md). See the [API reference](https://vocasync.io/api-reference) for endpoints and presigned uploads.
