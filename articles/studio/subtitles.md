---
title: Subtitles and translations
slug: studio/subtitles
category: Studio
order: 50
audience: public
updated: 2026-12-22
description: Check timed text as subtitles in VocaSync Studio, set the reading speed and line lengths, download SRT and VTT, and translate subtitles into other languages.
keywords: [studio, subtitles, cues, characters per second, SRT, VTT, translate subtitles]
search:
  description: The cue view, reading speed, SRT and VTT downloads, and translating subtitles in Studio.
  keywords: [subtitles, cues, translations, srt, vtt]
  sections:
    - heading: Paragraphs and cues
      description: Switch a timed document between paragraphs and cues.
      keywords: [cue view, cues, paragraphs, view]
    - heading: Reading speed
      description: Characters per second, and when a cue is too fast to read.
      keywords: [cps, characters per second, too fast, reading speed]
    - heading: Subtitle settings and downloads
      description: Characters per line, lines per cue, speaker names, SRT and VTT.
      keywords: [characters per line, lines per cue, srt, vtt, download]
    - heading: Translations
      description: Translate a timed document into another language.
      keywords: [translate, translation, translate into, language]
    - heading: Translation options
      description: Register, reading speed limit and context for the translator.
      keywords: [register, formal, casual, context, reading speed limit]
    - heading: Retranslating
      description: Retranslate after the text changes.
      keywords: [retranslate, out of date, edited cues]
---

Check timed text as subtitles, download them as SRT or VTT, and translate them into other languages.

## Timed documents

A timed document has cues you can check and download as subtitles. A document becomes timed when:

- you **Import subtitles** (an SRT, VTT or VocaSync JSON file): it starts timed, with the file’s cues;
- you align a transcript or a script with **Align · price** (see [Transcripts and alignment](transcripts.md));
- you export a narration with **Export with word timings** (see [Exports](exports.md)).

A transcript has word times as soon as it is transcribed, but it isn’t timed until you align it. In your projects list, an aligned transcript or script and a narration exported with word timings keep their type and gain a **Timed** marker. Subtitles documents are timed from the start, so they never show the marker.

## Paragraphs and cues

A timed document has a **View** toggle at the far right of the toolbar row: **Paragraphs** shows the text to edit; **Cues** shows it as subtitles. Each cue shows:

- its number: press it to go to its paragraph in the Paragraphs view;
- its start and end time;
- its reading speed in characters per second, such as “14.2 CPS”;
- its text, wrapped into lines with the default subtitle settings. The Subtitles section’s settings (below) shape the downloads, not this list.

## Reading speed

A cue that asks viewers to read too quickly has its CPS in amber, with “Too fast to read comfortably”. The limit depends on how the language is written: {{reading_speed.limit}} characters per second for most languages, and {{reading_speed.limit_cjk}} for Chinese, Japanese and Korean, where each character carries more.

Translated cues are checked against the translation’s own reading speed limit, and have a second mark, “Too fast to read”, past a higher ceiling ({{reading_speed.ceiling}} and {{reading_speed.ceiling_cjk}} at the default limits).

## Untimed paragraphs

A paragraph you edit after it was timed loses its timing, so it isn’t in the cues or the subtitle files until you align again. The cue view says how many there are, for example “2 paragraphs have no timing yet, so they aren’t in the cues: they were edited after timing, or never timed.”

Imported subtitle cues are the exception: a cue from the file keeps its times when you edit its text. A paragraph you split off one has no times of its own.

## Subtitle settings and downloads

With **Cues** on, the Document panel has a **Subtitles** section:

- **Characters per line**: how long a subtitle line can be.
- **Lines per cue**: how many lines a cue can hold.
- **Speaker names**: whether the first cue of each paragraph starts with its speaker’s name.

**Download SRT** and **Download VTT** below them build the file with those settings. A transcript or imported subtitles also have **Subtitles (.srt)** and **Subtitles (.vtt)** in the top bar’s **Export** menu, which use the default settings. Subtitle downloads are free.

## Imported subtitles

Imported subtitles keep their own cue times. To get word timings, choose **Attach audio** in the **Audio** section, add the audio the subtitles belong to, then press **Align · price** ({{price.alignment}} a minute of audio, after any free alignment minutes). The speaker and find-and-replace tools work here as they do in a transcript.

## Translations

The panel’s **Translations** section translates a transcript or a timed document into any of {{count.translation_target_languages}} languages, when the document’s own language can be translated from. Each translation is into one language. Several can run at once, but not two into the same language:

1. In **Translate into**, choose a language (the list leaves out the document’s own language and any it already has).
2. Optionally open **Options** (below).
3. Press **Translate · price**. A notice tells you when it’s ready.

Each language then has its own tab. To add more, choose **Add another language**. Only timed text is translated: a document with nothing timed yet says so. A narration needs an export with word timings first.

## Translation options

The defaults suit most work, so the options wait behind **Options**:

- **Register**: the voice of the translation.
  - **Default**: No register is asked for. Choose one to set the voice of the translation.
  - **Formal**: For documentaries, news and broadcast.
  - **Casual**: For vlogs, interviews and contemporary fiction.
  - **Faithful (anime)**: Keeps honorifics, name order and each character's way of speaking.
  - **Faithful (drama)**: Keeps the shifts in formality and the terms of address that show status between characters.
- **Reading speed limit (characters per second)**: the translator keeps each subtitle at or below it; lower gives shorter lines. Leave it empty for the default of the language you translate into ({{reading_speed.limit}} for most languages, {{reading_speed.limit_cjk}} for Chinese, Japanese and Korean).
- **Context for the translator**: the setting, who speaks to whom, names and terms to keep. It is sent to the translator with the subtitles; viewers never see it.

## What a translation costs

Each language is priced separately, on its button:

- **A transcript made from audio** (transcribed in Studio, or opened from a transcription): {{price.transcript_translation}} a minute of audio.
- **Anything else** (imported subtitles, a script you aligned, a narration exported with word timings): {{price.text_translation}} per 1,000 characters translated.

You’re charged when the translation finishes; one that doesn’t finish costs nothing. Translation isn’t part of the free allowance. See [Billing & balance](../billing.md).

## A translation’s state

A language’s tab shows where it stands:

- **translating**: it’s running. Its cues can’t be edited until it finishes.
- **didn’t finish**: the last translation failed, at no charge. You can translate again.
- **out of date**: the document changed after it was translated. Retranslate to bring it up to date.

## Editing a translation

Each translated cue sits under its original line. Edit the translation in place: it saves when you leave the box, and the cue’s reading speed updates as you type. A cue you changed is marked **Edited**.

## Retranslating

A translated language offers **Retranslate · price**, at the same rates as the first time. You can change the options before you press it.

> [!WARNING]
> **Retranslating replaces every cue**
>
> A new translation replaces the whole translation, including cues you edited by hand. If you have edited any, Studio asks you to confirm first.

## Downloading a translation

Each language’s tab has its own **Subtitles** settings (characters per line, lines per cue, speaker names) with **Download SRT** and **Download VTT**. The file is named after the document and the language, and downloading is free.
