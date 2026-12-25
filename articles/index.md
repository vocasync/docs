---
title: Documentation
slug: ""
category: ""
order: 10
audience: public
updated: 2026-12-22
description: "Guides and how-tos for VocaSync: Studio in the dashboard for narration, transcripts and subtitles, the speech synthesis, alignment, transcription and translation services over the API, workflows, and billing."
keywords: [VocaSync docs, text to speech docs, forced alignment guide, transcription API docs, subtitling workflow, VocaSync Studio]
navTitle: Overview
search:
  title: Overview
  description: Studio in the dashboard, the services over the API, and where to start.
  keywords: [docs, overview, introduction, start, help]
  sections: []
---

Everything you need to work with VocaSync. In the dashboard, Studio is where you narrate text, transcribe and align audio, and make and translate subtitles. The same services (speech synthesis, forced alignment, transcription and translation) are also available over the API. New here? Start with [Getting started](getting-started.md), or jump to a section below. Building an integration? See the [API reference](https://vocasync.io/api-reference).

## Introduction

- [Getting started](getting-started.md): Create an account, add a card for the free allowance, narrate your first paragraph in Studio, and find your way around the dashboard.

## Studio

- [Studio overview](studio.md): The workspace: the text, the document panel, prices on every button, saving as you go, and the tips.
- [Starting a project](studio/new-project.md): The ways to start a document, the files you can import and their limits, and opening existing work in Studio.
- [Narration](studio/narration.md): Voices and quality, takes and pinning, what the colours mean, Synthesise all, pauses, pronunciation and playback.
- [Transcripts and alignment](studio/transcripts.md): Transcribe audio, name the speakers, correct the transcript against the audio, and align it for word timings.
- [Subtitles and translations](studio/subtitles.md): The cue view, subtitle settings, and translations you can edit and download.
- [Exports](studio/exports.md): Export narration as audio, with or without word timings, and download transcripts and subtitles.

## Services

- [Speech synthesis](synthesis.md): Turn text into speech: voices, quality tiers, output formats, your pronunciation library, and how the API splits long text.
- [Forced alignment](alignment.md): Word-level timestamps from your own transcript: JSON, SRT and WebVTT output.
- [Transcription](transcription.md): Speech-to-text across {{count.transcription_languages}} languages, then review and align the transcript.
- [Translation](translation.md): Translation with register-aware tone and subtitle readability limits.

## API workflows

- [Subtitling](subtitling.md): Transcription, alignment and translation in one bundle started through the API, with optional transcript review.
- [Subtitle Base](subtitle-base.md): Transcription and alignment in one bundle: timed cues in the language you recorded, no translation stage.
- [Quick Translate](quick-translate.md): Transcription and translation in one bundle: translated subtitles without forced alignment.
- [Dub-Prep](dub-prep.md): Synthesis and alignment in one bundle: narration with word-level timings for dubbing.

## Developers

- [API keys & authentication](api-keys.md): Create keys, authenticate requests, and drive every VocaSync service from your own code.
- [Webhooks](webhooks.md): Subscribe to job and pipeline events, filter what you receive, and verify signatures.
- [Publishable keys](publishable-keys.md): Share artifacts publicly with scoped, revocable keys, without exposing your API secret.
- [Integrations](integrations.md): Official plugins for Astro and WordPress, plus building your own integration.
- [Astro plugin](integrations/astro.md): Add narrated audio and word-level highlighting to an Astro site.

## Account & billing

- [Projects](projects.md): Your Studio documents and API projects in one list: details pages, downloads, workflows, and restoring a deleted document.
- [Billing & balance](billing.md): Pay-as-you-go top-ups, the free allowance, how Studio and the API charge, and volume pricing.
- [Account & notifications](account.md): Passkeys and sessions, email notifications, support tickets, and deleting your account.

## Reference

- [Glossary](glossary.md): Plain-language definitions of the terms used across VocaSync and these docs.
- [Troubleshooting](troubleshooting.md): Fixes for the problems people hit most: Studio refusals, failed jobs, language mismatches, low balance and webhooks.
