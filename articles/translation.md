---
title: Translation
slug: translation
category: Services
order: 40
audience: public
updated: 2026-12-22
description: Translate timed subtitle artefacts into {{count.translation_target_languages}} languages with the timeline preserved exactly, plus register, speaker gender and reading-speed handling. VocaSync translation guide.
keywords: [translation, subtitle translation, register, speaker gender, reading speed, CPS]
search:
  description: Translate timed subtitles into {{count.translation_target_languages}} languages with the timeline preserved exactly, plus register and speaker gender.
  keywords: [translation, translate, subtitles, register]
  sections:
    - heading: Register and speaker gender
      description: Formal, casual, anime-faithful and drama-faithful registers, and speaker gender over the API.
      keywords: [tone, register, formal, casual, anime, drama, gender]
    - heading: Reading speed
      description: Keep each subtitle at or below a characters-per-second (CPS) limit.
      keywords: [cps, readability, characters per second, subtitle]
    - heading: In Studio
      description: Translate a timed document from the Translations section in Studio.
      keywords: [studio, translate into, translations]
---

Translate a timed subtitle artefact into another language, with the timeline preserved exactly.

## What it does

Translation takes a *timed* artefact — an SRT, a WebVTT file, or an `alignment.json` — and produces the same file in another language. Every `start_time`, `end_time` and segment index is copied byte-for-byte from your source. Only the text changes.

> [!NOTE]
> **Timings never come from the model**
>
> The translation supplies text and nothing else. Timings are reattached from your source artefact server-side, so no model response can move a cue.

## Why a cue is not a sentence

Subtitle cues are where a line ran out of width, not where a thought ended. A cue reading *“called family”* only makes sense as the tail of the cue before it — *“…vultures I once”*. Translated on its own it becomes a verb of summoning, which is not what the line says.

So VocaSync never translates cues one at a time. Your transcript goes to the model as continuous writing, and the finished translation is laid back across your original cues — with wording free to move across cue boundaries where the target language needs it. A phrase that recurs in your source gets the same rendering every time it appears.

## Languages

You can translate **into** any of {{count.translation_target_languages}} languages — the same set the rest of VocaSync speaks.

The language you translate **from** is a smaller set:{{count.translation_source_languages}} languages. That is not an arbitrary limit. A timed artefact has to be produced by [alignment](alignment.md) in the first place, so a source language has to be one alignment supports. A target needs nothing but text.

## Reading speed

A subtitle has to be readable in the time it is on screen. That is measured in **characters per second (CPS)**, and translations often run longer than their source — so a cue that was comfortable in English can be too dense once translated.

Cues that exceed the limit are condensed automatically rather than shipped with a warning attached. The limit itself depends on the writing system: a Chinese character carries far more information than a Latin one, so the same characters-per-second figure is a very different amount of reading. You can set your own limit for a translation if you need a different threshold.

## Register and speaker gender

Register sets the voice of the translation:

- **Formal** — documentaries, news, business content, broadcast subtitling.
- **Casual** — vlogs, interviews, podcasts, contemporary fiction.
- **Anime-faithful** — keeps honorifics, name order and character speech patterns rather than domesticating them.
- **Drama-faithful** — keeps the formality shifts and terms of address that carry status between characters.

Some languages mark the speaker’s gender grammatically where English does not — Slavic past-tense verbs, for one. It cannot be inferred from a genderless source, so **speaker gender** is a setting you supply. Left unset, the translation prefers constructions that avoid the marking and stays consistent where it cannot. Speaker gender is an API option: Studio has no control for it, so a translation made in Studio always leaves it unset.

You can also add a free-text context note describing the production, and both register and speaker gender are included at no extra cost.

## Word-level timings

Translated artefacts carry **segment-level** timings only. There is no per-word timing on a translated track, and that is deliberate: words do not correspond one to one between languages, and a translated word has no audio to measure against. Any per-word timing would be invented rather than measured.

> [!NOTE]
> **If you need measured word timings**
>
> Translate, then [synthesise](synthesis.md) the translation, then run [alignment](alignment.md) on that audio. The timings then come from real speech.

## Pricing

{{price.text_translation_pounds}} per 1,000 source characters. One rate — register and speaker gender are included, and there is no upgrade tier.

> [!NOTE]
> **Part of the Subtitling workflow**
>
> Translation is the final stage of the [Subtitling workflow](subtitling.md), where it is covered by the {{price.subtitling_pounds}}/min bundle rate rather than charged separately.

## In Studio

In the dashboard, you translate a timed Studio document (such as a transcript or imported subtitles) from its **Translations** section: choose a language in **Translate into**, set **Register**, a reading speed limit or a context note under **Options** if you want them, and press **Translate** (the price is on the button). A transcript made from audio is priced at {{price.transcript_translation_pounds}} per minute of audio; other text at the per-character rate above. See [Subtitles and translations](studio/subtitles.md).

## Via the API

Translate from your own code with an [API key](api-keys.md). Endpoints and source-artifact handling are documented in the [API reference](https://vocasync.io/api-reference).
