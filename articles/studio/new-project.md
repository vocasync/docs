---
title: Starting a project
slug: studio/new-project
category: Studio
order: 20
audience: public
updated: 2026-12-22
description: The five ways to start a Studio document, what an import keeps, the import and audio limits, Open in Studio, Review in Studio and Recently deleted.
keywords: [new project, import, docx, audio upload, studio]
search:
  description: Five ways to start a document, imports and their limits, Open in Studio, Review in Studio and Recently deleted.
  keywords: [new project, create, start, blank, studio]
  sections:
    - heading: The five ways in
      description: Blank, Import a document, Start from audio, Align my audio to a script, Import subtitles.
      keywords: [blank, import, start from audio, align my audio, import subtitles]
    - heading: Importing a document
      description: Word, RTF, OpenDocument, EPUB, Markdown, HTML and text files, and what an import keeps.
      keywords: [import, docx, epub, markdown, word, pdf]
    - heading: Import limits
      description: Imports up to {{limit.import_mb}} MB, and the most a document holds.
      keywords: [limit, too big, file size, split, characters]
    - heading: Open in Studio
      description: Open a finished API transcription or synthesis as a Studio document.
      keywords: [open in studio, api project, existing work]
    - heading: Review in Studio
      description: Correct a workflow's transcript in Studio, then Approve & continue.
      keywords: [review in studio, approve, workflow, review gate]
    - heading: Recently deleted
      description: Deleted documents can be restored for {{limit.deleted_days}} days.
      keywords: [recently deleted, restore, undelete, trash, delete]
---

Every Studio document starts from New project, or from work you already have.

## The five ways in

Press **New project** on the Projects page (or under Quick actions on the dashboard). The dialog, **Choose how to start**, offers five ways in. Whichever you choose, you can rename the document and change its settings later.

| Way in | What it makes | Next steps |
| --- | --- | --- |
| **Blank** Write your text, then narrate it paragraph by paragraph. | A narration. | Type or paste your text, then synthesise each paragraph. |
| **Import a document** Bring in text from Word, RTF, OpenDocument, EPUB, Markdown, HTML or plain text, then narrate it. | A narration with your file's text. | Check what the import left out, then synthesise. |
| **Start from audio** Upload audio and transcribe it, then edit, align and translate the transcript. | A transcript, empty until the audio is transcribed. | Add your audio, Transcribe it, Edit the transcript. |
| **Align my audio to a script** Upload audio and add the script that was read, then align them for word timings and subtitles. | A transcript holding your script. | Add the script, Add the audio, Align them. |
| **Import subtitles** Bring in an SRT, VTT or VocaSync JSON file to edit, translate or align. | A timed document with your cues. | Edit the cues, translate them, or attach the audio and align it. |

A **Start from audio** or **Align my audio to a script** document shows its steps above the text and ticks each one off. For **Align my audio to a script** you can **Import a script file** in the dialog, or choose **I’ll type or paste it** and add it in the document. See [Narration](narration.md), [Transcripts and alignment](transcripts.md) and [Subtitles and translations](subtitles.md) for what comes next.

## Importing a document

**Import a document** reads .docx, .rtf, .odt, .epub, .txt, .md and .html files. **Import subtitles** reads .srt, .vtt and VocaSync .json files. PDF files can’t be imported: save the text in one of these formats first.

The file is read in your browser; nothing is uploaded until you press **Create the document**. Before then, Studio tells you how many paragraphs, headings and pauses (or cues) it found, and what it left out:

- Tables, images, comments, footnotes and endnotes are not imported.
- Tracked changes are accepted: inserted text is kept, deleted text is gone.
- Links keep their text, as plain text.
- Headings, bold and italic are kept where the file has them.

A subtitle file chosen under Import a document opens as subtitles.

## Import limits

- A file can be up to {{limit.import_mb}} MB.
- A document holds up to {{limit.document_blocks}} paragraphs, headings and pauses, and up to {{limit.document_chars}} characters of text.

A file past any of these is refused with the reason, and nothing is created: split it into smaller files and import them one at a time.

## Adding audio

**Start from audio** and **Align my audio to a script** documents take their audio in the right rail’s **Audio** section: drop a file there or choose one. Studio reads MP3, WAV, OGG, WebM, FLAC and M4A files, up to {{upload.alignment_mb}} MB. A document has one audio file: once it is added it can’t be replaced.

Adding the audio is free. Transcribing and aligning it show their prices on their buttons; see [Transcripts and alignment](transcripts.md).

## Open in Studio

A finished transcription or synthesis project you made through the API has **Open in Studio** on its details page. It makes a new Studio document from the project, and leaves the project exactly as it was:

- **A transcription** opens as a transcript with its words, speakers and word timings, and its audio when the project measured it.
- **A synthesis project** opens as a narration with the text it was made from, as headings and paragraphs, and its voice, language, quality, export format and pronunciation setting. The project’s audio is one joined file, so no paragraph has a take yet.

Pressing Open in Studio again opens the same document, unless you have deleted it: then a new one is made. Work too large for a Studio document is refused, and nothing is made.

## Review in Studio

A workflow that pauses for you to review its transcript says **This workflow is waiting for your review** on its page, with two choices:

- **Review in Studio** opens the transcript as a Studio document (listed as Transcript), so you can correct it against the audio. When you’re done, press **Approve & continue** in the right rail’s **Audio** section: the workflow carries on with the transcript as you left it.
- **Approve without changes** carries the workflow on with the transcript exactly as it was heard, after you confirm.

## The Projects list

The Projects page lists your Studio documents and your API projects together, newest first, with a search and filters (Studio is one of the types). A Studio document opens in Studio; an API project opens its details page. Each Studio document is labelled by how it started:

- **Narration**: Blank or Import a document, or opened from a synthesis project.
- **Transcript**: Start from audio, or opened from a transcription or a workflow’s review.
- **Script alignment**: Align my audio to a script.
- **Subtitles**: Import subtitles.

Once a document is aligned, or exported with word timings, it also shows **Timed**. A transcript has word times from transcription, but isn’t timed until then. Subtitles documents are timed from the start, so they never show the marker.

## Rename, duplicate and delete

Each Studio document in the list has its own **Rename**, **Duplicate** and **Delete** buttons. In the document itself, **Rename** is beside the name and the others are in the **⋯** menu.

A duplicate copies the text, the settings, the audio and the word timings. It starts with no takes, nothing locked, no translations and no exports, and without the cover image.

## Recently deleted

A deleted document moves to **Recently deleted**, on the Projects page. It stays there for {{limit.deleted_days}} days: press **Restore** to bring it back to your projects. After that, the document and its files are removed for good.

> [!NOTE]
> **Read-only while deleted**
>
> A document in Recently deleted can’t be changed. Restore it to edit it again.
