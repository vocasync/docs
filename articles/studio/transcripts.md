---
title: Transcripts and alignment
slug: studio/transcripts
category: Studio
order: 40
audience: public
updated: 2026-12-22
description: Transcribe audio in VocaSync Studio, correct the transcript against the audio, name the speakers, then align it for word timings and subtitles.
keywords: [studio, transcript, transcribe audio, speakers, find and replace, forced alignment, align audio to script]
search:
  description: Transcribe audio in Studio, correct it against the audio, name speakers and align it for word timings.
  keywords: [transcript, transcribe, alignment, studio, audio]
  sections:
    - heading: Start from audio
      description: Add audio and transcribe it.
      keywords: [start from audio, upload audio, transcribe, add audio]
    - heading: Speakers
      description: Name the speakers once and the name applies everywhere they speak.
      keywords: [speakers, speaker names, rename speaker, speaker 1]
    - heading: Find and replace
      description: Find and replace, and Correct every instance.
      keywords: [find, replace, correct every instance, search]
    - heading: Before aligning
      description: The checks for text alignment would misread.
      keywords: [checks, before aligning, drift, warnings]
    - heading: Align
      description: Align the transcript to its audio for word timings.
      keywords: [align, word timings, timestamps, forced alignment]
    - heading: Align my audio to a script
      description: Add a script and its audio, then align them.
      keywords: [script, align my audio, audiobook, script alignment]
    - heading: Reviewing a workflow’s transcript
      description: Review in Studio, then Approve & continue.
      keywords: [review, approve, workflow, review gate]
---

Turn audio into a transcript you can edit against the audio, then align it for word timings and subtitles.

## Start from audio

Choose **New project**, then **Start from audio**. The document opens with its next steps above the text: **Add your audio**, **Transcribe it** and **Edit the transcript**.

1. In the **Audio** section of the Document panel, drop an audio file on the drop zone or choose one: MP3, WAV, OGG, WebM, FLAC or M4A, up to {{upload.alignment_mb}} MB. One file per document: once audio is added it can’t be swapped for another file.
2. Press **Transcribe · price**. The price is for the whole recording, worked out from its measured length. Transcription works out the spoken language itself.

The other ways in are covered in [Starting a project](new-project.md).

## While it transcribes

Transcription usually takes a few minutes. You can close the page: when it finishes you get a notice on the document and on your projects list (“Transcription finished.”), and an email if no Studio page has the document open and your notification settings allow it.

The document can’t be edited until the transcript arrives. Meanwhile the panel lists what you can do next and what each costs: editing the transcript and naming the speakers, and downloading it as .txt and .json, are included; aligning and translating show their prices.

## Editing against the audio

Edit the transcript like any text. Words the transcription wasn’t sure of have a wavy underline; hover one to read “We weren’t sure we heard this word right. Check it against the audio.”

- **Play** in the transport bar at the bottom starts from the word the cursor is in. The word being heard is highlighted as it plays.
- While it plays, click a word to jump the audio to it.
- A word you change loses its timing until you align again. Words you leave alone keep theirs, even when you split or join paragraphs.

Edits save as you go.

## Speakers

When the transcription tells voices apart, each paragraph shows its speaker. Speakers without a name show as “Speaker 1”, “Speaker 2” and so on.

Under **Transcript tools**, choose **Speakers** to open **Name the speakers**. Play each speaker’s first line to hear who it is, type a name and press **Rename**. The new name applies everywhere they speak.

## Find and replace

**Find and replace** changes every match in the document at once. Tick **Match case** or **Whole words only** to narrow it, then press **Replace all**. You can undo it.

To fix a word the transcription got wrong everywhere, select it in the text and choose **Correct every instance**: the same dialog opens with that word already filled in.

## Before aligning

The **Before aligning** checks under Transcript tools look for things alignment would misread:

- **How much has changed.** What percentage of the words changed from what was heard. Past {{limit.drift_warn_percent}}%, Studio warns that words that aren’t in the audio make alignment place the timings wrongly: check your edits before aligning.
- **Text that would be read as words.** Speaker labels typed into a paragraph (like “Speaker 1:”), timestamps, subtitle timings or headers, a line starting with “#” and a space, or a leading “---” line. Each one names its paragraph; press **Go to** to jump to it.

With nothing to fix, it reads “Nothing in the text that alignment would misread.”

## Align

**Align · price** in the Audio section times every word of the text against the audio. Your edits are saved first, and the price on the button is what you pay. While it runs the section reads “Aligning to the audio…”, and a notice tells you when it has finished.

Once aligned, the document is timed: it gains the **Paragraphs** / **Cues** view and subtitle downloads (see [Subtitles and translations](subtitles.md)). If you edit afterwards, align again to time the changed paragraphs; each alignment is charged.

> [!NOTE]
> **Alignment languages**
>
> Alignment covers {{count.alignment_locales}} (see [Forced alignment](../alignment.md)). For any other language the button stays off and reads “Alignment isn’t available for this document’s language.”

## Align my audio to a script

If you already have the words that were read, you don’t need transcription. Choose **New project**, then **Align my audio to a script**. The document’s steps are **Add the script**, **Add the audio** and **Align them**:

1. Add the script: **Import a script file** when you create the document, or choose **I’ll type or paste it** and put it in the document.
2. Add the audio in the Audio section, as above.
3. Press **Align · price**.

The script should be exactly what was said: run the Before aligning checks first.

## The transcript’s language

The **Language** row in the panel’s **Document** section is the language alignment and translation work in. Transcription works out the spoken language itself, and a document is transcribed once.

Change the language there, then confirm with **Apply** (or **Cancel**). Alignment and translation use the new language from then on. The text already in the document doesn’t change.

## Downloading the transcript

The **Export** menu in the top bar downloads the transcript at no charge:

- **Transcript (.txt)**: the text.
- **Transcript with timings (.json)**: the text with each word’s time. Words you edited have no timing until you align.

Timed documents also offer subtitles here. See [Exports](exports.md) for everything you can download.

## Reviewing a workflow’s transcript

A workflow started through the API can pause for you to review its transcript. Its page then reads “This workflow is waiting for your review”:

- **Review in Studio** opens the transcript as a Studio document (listed as a Transcript in your projects). Correct it against the audio, then press **Approve & continue** in the Audio section. Your edits are saved first, and the workflow carries on with the transcript as you leave it.
- **Approve without changes** on the workflow’s page sends the transcript on exactly as it was heard, after you confirm with **Approve**.

## What it costs

- **Transcription:** {{price.transcription}} a minute of audio.
- **Alignment:** {{price.alignment}} a minute of audio. With a payment card on file, your free allowance of {{free.alignment_minutes}} alignment minutes every {{free.period_days}} days is used first.
- **Translating a transcript:** {{price.transcript_translation}} a minute of audio per language (see [Subtitles and translations](subtitles.md)).
- Editing, speakers, find and replace, the checks, playback and the transcript downloads are free.

Per-minute prices are charged on at least {{billing.min_seconds}} seconds, then in {{billing.step_seconds}}-second steps. Each price shows on its button before you press, and a run is charged that price when it finishes; one that doesn’t finish costs nothing. If the price has changed by the time you press, Studio shows the new one and asks you to press again. See [Billing & balance](../billing.md).
