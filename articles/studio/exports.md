---
title: Exports
slug: studio/exports
category: Studio
order: 60
audience: public
updated: 2026-12-22
description: "Export a Studio narration as audio, with or without word timings, and download transcripts and subtitles: the options, the history and what each costs."
keywords: [export, word timings, download, srt, audio]
search:
  description: Export a narration's audio with or without word timings, and download transcripts and subtitles.
  keywords: [export, download, audio, studio]
  sections:
    - heading: The Export dialog
      description: Title, author, cover, loudness and a ZIP of one file per paragraph.
      keywords: [export options, cover, loudness, lufs, zip]
    - heading: Word timings
      description: "Export with word timings: JSON, SRT and VTT with the audio."
      keywords: [word timings, json, srt, vtt, highlighting]
    - heading: Export history
      description: Every export of a document, ready to download again.
      keywords: [exports, history, download all]
    - heading: What each costs
      description: What an export and each download costs.
      keywords: [export price, free, cost]
---

Export a narration as one audio file, with word timings if you want them, and download transcripts and subtitles.

## Before you export

A narration’s export is its pinned takes, joined in order with your pauses between them. So every paragraph needs a pinned take first. If some don’t, the Export dialog lists them (**Choose a take for each paragraph first**) and the export buttons stay off.

Paragraphs that are out of date don’t stop an export. The dialog lists them and exports the takes you pinned, so regenerate and pin them first if you want the new text read.

## The Export dialog

Press **Export** in the top bar. The dialog has two buttons, each with its price:

- **Export with word timings**: the audio plus word timings. See below.
- **Export audio only · free**: the audio on its own.

Under **Options**:

- **Export format**: {{list.output_formats}}. It starts at the document’s own Export format, which you set in the right rail’s Document section.
- **Title** and **Author**, written into the audio file. The title starts as the document’s name.
- **Cover image**: **Upload a cover** (PNG or JPEG) to write it into the file. Once the document has one, **Include the cover** turns it on or off for this export.
- **Also one file per paragraph (ZIP)**: a ZIP with each paragraph’s take as its own file, as well as the joined audio.
- **Loudness**: **Off (as recorded)**, or a target of {{list.loudness_targets}}. It is off unless you choose one.

Studio saves your latest edits before it starts. If that changes the price, the button shows the new one and you press again. When the export starts the dialog closes; the export appears under **Exports** when it’s ready.

## Word timings

**Export with word timings** gives you the audio with when each word is said, as JSON, SRT and VTT files. It is for highlighting the words as the audio plays, or for subtitles.

- It is offered in the languages [alignment](../alignment.md) supports. In other languages the button is off and says **Word timings aren’t available for this language.**
- Its price is alignment of the exported audio (the pinned takes and the pauses between them), at {{price.alignment}} a minute. With a card on file, your {{free.alignment_minutes}} free alignment minutes every {{free.period_days}} days are used first.
- It is charged every time you export with word timings, when the export finishes. An export that fails isn’t charged.
- After it, the document is timed: it gains the **Paragraphs** / **Cues** view and **Translations**. See [Subtitles and translations](subtitles.md).

## Export history

**Exports**, at the bottom of the right rail, lists each export with its date, format, whether it has word timings, and its state: **Queued**, **Exporting**, **Ready** or **Failed**. A ready export has a button for each file: **Audio**, **Per-paragraph ZIP** if you asked for one, and JSON, SRT and VTT for word timings. **Download all** puts them in one ZIP. Downloading is free, as often as you like.

The document’s details page (**View project details** in the **⋯** menu) lists every export under **Work on this document**, with what it was charged.

> [!NOTE]
> **Deleting the document**
>
> If you delete the document, its exports are removed with it when it leaves Recently deleted, after {{limit.deleted_days}} days.

## Transcript and subtitle downloads

Transcripts and timed documents have an **Export** menu in the top bar once they have text. The files are made in your browser and are free:

- **Transcript (.txt)**: the text.
- **Transcript with timings (.json)**: the text with each word’s timing. Words you edited have no timing until you align.
- **Subtitles (.srt)** and **Subtitles (.vtt)**, in a timed document, with the default subtitle settings.

To choose how the subtitles are laid out, switch to **Cues**: the **Subtitles** section in the right rail sets **Characters per line**, **Lines per cue** and **Speaker names**, and its **Download SRT** and **Download VTT** use them. See [Subtitles and translations](subtitles.md).

## What each costs

| Export or download | Cost |
| --- | --- |
| Export audio only | Free |
| Export with word timings | Alignment of the exported audio, {{price.alignment}} a minute, every time you export; free alignment minutes are used first |
| Downloading an export again from Exports | Free |
| Transcript downloads (.txt, .json) | Free |
| Subtitle downloads (.srt, .vtt) | Free |

How alignment time is rounded, and what happens when your balance is short, is on [Billing & balance](../billing.md#how-studio-charges).
