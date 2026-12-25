---
title: Speech synthesis
slug: synthesis
category: Services
order: 10
audience: public
updated: 2026-12-22
description: Turn text into studio-quality speech with VocaSync — voices, quality tiers, output formats, your pronunciation library, and chunking.
keywords: [text to speech, TTS, speech synthesis, voices, pronunciation library]
search:
  description: Turn text into natural-sounding speech over the API, or narrate in Studio.
  keywords: [tts, text to speech, synthesis, voice, audio]
  sections:
    - heading: Voices & quality tiers
      description: Pick a voice and choose Standard or High Fidelity quality.
      keywords: [voices, quality, standard, high fidelity, tier]
    - heading: Output formats
      description: The audio formats synthesis can return.
      keywords: [mp3, aac, opus, flac, wav, format]
    - heading: Pronunciation library
      description: Spell out once how names and technical terms are said, for your narrations to use.
      keywords: [pronunciation, phonetic, names, spelling, library]
    - heading: Chunking rules
      description: Tune how long text is split before synthesis (API only).
      keywords: [chunking, chunk, split, headings]
    - heading: Voice catalogue endpoint
      description: Read voices, languages, tiers and limits from GET /api/v1/synthesis/info.
      keywords: [catalogue, voices endpoint, info, api, curl, fetch]
    - heading: Migrating from the legacy voice names
      description: Old voice names map to new voices until {{date.old_voice_names_end}}.
      keywords: [legacy, alloy, deprecated, voice names, migrate]
    - heading: Language handling
      description: Language detection, dub-prep language rules and billing.
      keywords: [language, detect, language required, chinese, cjk]
    - heading: In Studio
      description: Narrate a document paragraph by paragraph in Studio.
      keywords: [studio, narration, takes]
---

Convert text into natural, studio-quality speech across dozens of languages.

## What it does

Speech synthesis (text-to-speech) takes the text you provide and renders it as spoken audio in the voice you choose. It supports {{count.speech_languages}} languages and {{count.voices}} VocaSync voices, and every voice speaks every language.

## Voices & quality tiers

Pick a voice from the [voice library](https://vocasync.io/voices) (the default is Slate), then choose a quality tier:

- **Standard** — fast, cost-effective, and covered by the [free allowance](billing.md) ({{free.synthesis_chars}} characters every {{free.period_days}} days, with a payment card on file).
- **High Fidelity** — richer, more expressive output for final production content. Not included in the free tier.

Over the API you choose the voice and tier on each request; in Studio they are settings of the document. Chinese, Japanese and Korean are always billed at Standard. See [pricing](https://vocasync.io/pricing) for current per-character rates.

## Output formats

Synthesis can produce audio in any of these formats, so you can match your delivery target without re-encoding:

- **MP3** — universal, small files.
- **AAC** — efficient, broadly supported.
- **OPUS** — excellent quality at low bitrates.
- **FLAC** — lossless.
- **WAV** — uncompressed.

## Pronunciation library

Names, brand names, and technical terms don’t always come out the way you want. Add a word to your pronunciation library, spell it out the way it should sound (for example “Voh-kuh-sync” for VocaSync), and choose the accent you spelled it in. We work out the pronunciation from your spelling, and you can edit it if you want to fine-tune it. Use the Pronunciations page in the dashboard, or the `/v1/pronunciations` endpoints in the API.

Every entry is used in every narration whose text contains the word, except where the narration’s language can’t take it: in Chinese, Japanese and Korean narrations, an entry spelled for another language is left out. Capitals don’t matter, except that a word saved with a capital first letter only matches where it starts with a capital too. You can limit an entry to certain languages. To leave your library out of a single request, send `usePronunciationLibrary` as `false`.

> [!TIP]
> **Set it once, reuse everywhere**
>
> A library holds up to {{pronunciation.library_words}} words. Narrations that have already started keep the pronunciations they began with, so later edits only affect new requests.

## Chunking rules

Long text is split into chunks before synthesis. You can tune the chunking behaviour — target chunk size, hard length limits, and how headings are handled — to control pacing and keep natural pauses where you want them.

Chunking rules are an API option. Studio has none: each paragraph is its own take, and you set the pacing with headings and pauses in the document.

## Alignment after synthesis

Need word-level timings for the audio you generate? The [Dub-Prep workflow](dub-prep.md) runs synthesis and [forced alignment](alignment.md) as one job and charges a single upfront price. Synthesis on its own does not start an alignment: the old `align=true` field is retired, and a request that sends it is refused with a 400.

## Voice catalogue endpoint

Don’t hard-code voices or languages. Call `GET /api/v1/synthesis/info` to read the live catalogue. It needs no authentication, and responses are cached for a few minutes. Browse the same data on the [voices page](https://vocasync.io/voices).

- `voices` — each voice has an `id`, `displayName`, `description`, `tags`, `previews` (a sample URL per language) and the `languages` it speaks. Voices that are temporarily unavailable are left out.
- `defaultVoice` — the voice used when a request doesn’t name one.
- `deprecatedVoices` — legacy names still accepted, each with its `replacement` and an `acceptedUntil` date.
- `languages` — each has a `code`, `name` and the `tiers` it offers (`sd` and/or `hd`).
- `tiers` — the tier ids with their names, Standard and High Fidelity.
- `formats` — the output formats you can request.
- `limits` — currently `maxInputChars`, the largest text a single request accepts.

```sh
curl https://vocasync.io/api/v1/synthesis/info
```

```js
const res = await fetch("https://vocasync.io/api/v1/synthesis/info");
const info = await res.json();

const voice = info.voices.find((v) => v.id === info.defaultVoice);
console.log(voice.displayName, info.languages.length, "languages");
```

## Migrating from the legacy voice names

Earlier integrations used a different set of voice names. They keep working: each is mapped to its new voice automatically, so nothing needs changing today. After {{date.old_voice_names_end}}, requests using an old name are rejected, so switch to the new name before then.

{{table.old_voice_names}}

The Astro and WordPress plugins handle the move for you. Audio you have already generated is not re-rendered; only new requests use the new voice.

## Language handling

- **Detection.** When you omit `language`, it is detected from the text. A declared language is respected unless the text is clearly in another one. Very short text can’t be detected reliably and is treated as English.
- **Dub-prep.** Dub-prep aligns the audio it generates, so it can’t guess. Short text with no `language` is rejected with a 422 `VALIDATION_ERROR` whose `details.code` is `LANGUAGE_REQUIRED`; pass `language` explicitly. See [Dub-Prep](dub-prep.md).
- **Billing.** Chinese, Japanese and Korean are billed at Standard, even when High Fidelity is requested.

## In Studio

In the dashboard, synthesis happens in a Studio narration. You choose the **Language**, **Quality** and **Voice** in the document’s settings, then make a take of each paragraph (or press **Synthesise all**), pin the takes you want and export them. Takes are charged in {{billing.step_chars}}-character steps as they complete, at the same per-character rates as the API. See [Narration](studio/narration.md).

## Via the API

To synthesize from your own code, create an [API key](api-keys.md) and call the synthesis endpoint. Full request and response schemas live in the [API reference](https://vocasync.io/api-reference).
