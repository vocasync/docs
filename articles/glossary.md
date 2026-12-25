---
title: Glossary
slug: glossary
category: Reference
order: 10
audience: public
updated: 2026-12-22
description: Plain-language definitions of the terms used across VocaSync and these docs.
keywords: [glossary, definitions, terms, forced alignment, ASR]
search:
  description: Plain-language definitions of VocaSync and Studio terms.
  keywords: [glossary, definitions, terms, take, pin, cue, owed]
  sections: []
---

Plain-language definitions of the terms used across VocaSync and these docs.

## Terms

**Forced alignment**

Locking a known transcript to its audio to produce exact word- and segment-level timestamps. The words you provide come back unchanged, timestamped.

**Transcription (ASR)**

Automatic speech recognition — turning spoken audio into text. Unlike alignment, it infers the words rather than being given them.

**Speech synthesis (TTS)**

Text-to-speech — generating spoken audio from written text in a chosen voice.

**Translation**

Converting text or subtitles from one language into another, with register-aware tone and subtitle-aware constraints.

**Workflow / bundle**

A multi-stage pipeline you start through the API that chains services and is priced as one upfront unit — for example Subtitling or Dub-Prep. In the dashboard, the same steps are actions on a Studio document.

**CPS (characters per second)**

A subtitle's reading speed: its characters divided by the seconds it is on screen. Capping CPS keeps lines on screen long enough to read comfortably; Studio shows each cue's CPS and marks cues that are too fast.

**Quality tier**

The quality/cost level of a service — for example Standard versus High Fidelity synthesis. Translation has a single tier.

**Pronunciation library**

Your saved list of words, names, and technical terms, each with a spelling that shows how it should be said. It is used in every narration whose text contains them, except that Chinese, Japanese and Korean narrations leave out entries spelled for another language.

**Chunking**

In the API, splitting long text into smaller pieces before synthesis, controllable via chunking rules (target size, hard limits, heading handling). Studio needs none: it narrates paragraph by paragraph.

**Artifact**

A downloadable output file from a completed project — audio, JSON, SRT, WebVTT, or TXT.

**API key**

A secret credential (prefixed voca_) that authenticates your requests to the VocaSync REST API. Shown once at creation.

**Publishable key**

A scoped, revocable key (prefixed pk_) for read-only public access to a project's artifacts, safe to expose in a browser.

**Webhook**

An HTTP callback VocaSync sends to your URL when a job or pipeline changes state, signed with HMAC for verification.

**Idempotency key**

A client-supplied identifier that lets you safely retry a create request without producing duplicate jobs.

**Presigned URL**

A temporary, signed link that lets you upload or download files directly to storage without exposing credentials.

**Free tier**

An allowance of {{free.alignment_minutes}} minutes of alignment and {{free.synthesis_chars}} characters of Standard synthesis every {{free.period_days}} days, available with a payment card on file. The {{free.period_days}} days run from when your period started, not from the start of a calendar month. It applies in Studio as in the API.

**Studio**

The dashboard's editor for narration, transcripts and subtitles. You open it from Projects: with New project, Open in Studio on a project's details page, or Review in Studio on a workflow waiting for your review.

**Document**

One piece of work in Studio: a narration, a transcript or timed text. It saves as you go and is listed on your Projects page.

**Document panel**

The column to the right of the text in Studio. It holds the document's settings (language, quality, voice), the takes of the paragraph you are in, the audio and transcript tools, the subtitle settings and the translations, depending on the document.

**Paragraph**

The part of a Studio document that is narrated, timed and translated as one. Headings and pauses are the other parts a document can hold.

**Take**

One narrated reading of a paragraph. Every take is billed, whether you pin it or not; a take that fails or is cancelled costs nothing. Studio keeps a paragraph's pinned take and its {{limit.other_takes_kept}} newest other takes.

**Pin**

Choosing a paragraph's take. The pinned take is the one that plays and exports.

**Out of date**

A paragraph that changed since its chosen take was made, or a translation whose document changed after it was translated.

**Lock**

In a narration, a locked paragraph can't be edited, and Synthesise all skips it. Unlock it to change it.

**Synthesise all**

Makes a take for every paragraph that needs one in the whole document, the section you are in or your selection, at one price shown before you confirm. Locked paragraphs, and paragraphs over the length limit, are skipped.

**Run**

Work Studio does on a whole document: a transcription, an alignment, a translation or an export. Its price is on its button, and it is charged when it finishes. A document's runs are listed under Work on this document on its details page.

**Cue**

One subtitle: a few lines of text with a start and an end time.

**Translation (Studio)**

A document's subtitles in another language, with its own tab under Translations. You can edit its cues, retranslate it or download it as SRT or VTT.

**Recently deleted**

Where a deleted Studio document goes. You can restore it for {{limit.deleted_days}} days; after that it and its files are removed for good.

**Owed balance**

Studio charges narration in {{billing.step_chars}}-character steps as takes complete. When your balance can't pay a step, the take is still delivered and the amount is owed; it is settled from your next top-up.
