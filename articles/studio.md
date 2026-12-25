---
title: Studio overview
slug: studio
category: Studio
order: 10
audience: public
updated: 2026-12-22
description: "VocaSync Studio, the dashboard's editor for narration, transcripts, subtitles and translations: the workspace, autosave, tips and how prices are shown."
keywords: [studio, editor, narration, transcripts, workspace]
search:
  description: "The dashboard's editor for narration, transcripts, subtitles and translations: the workspace, the rail, autosave and prices."
  keywords: [studio, editor, workspace, autosave, document]
  sections:
    - heading: The workspace
      description: The top bar, toolbar, text column, outline and transport bar.
      keywords: [workspace, toolbar, outline, player, layout]
    - heading: The right rail
      description: "The Document panel beside the text: settings, takes, exports, audio, translations."
      keywords: [rail, document panel, settings, sidebar, panel]
    - heading: Saving
      description: Edits save as you go; what the save status means.
      keywords: [autosave, save, saved, unsaved, not saved]
    - heading: Tips
      description: The tips popover and Show tips in the ⋯ menu.
      keywords: [tips, tour, help, show tips]
    - heading: Prices and charges
      description: Every price is on its button, and nothing is charged until you confirm.
      keywords: [price, cost, charge, confirm]
    - heading: Small screens
      description: Studio is read-only on a phone; edit on a larger screen.
      keywords: [mobile, phone, read-only, small screen]
---

Studio is the dashboard's editor for narration, transcripts, subtitles and translations.

## What Studio is

Everything you make in the dashboard is a Studio document. A document can be a narration you write or import and have read aloud paragraph by paragraph, a transcript of your audio that you correct, align and translate, or a set of subtitles. Every document is listed on your **Projects** page, alongside the projects you make through the API.

## Getting to Studio

Studio has no item of its own in the sidebar. You reach it from your projects:

- **New project** on the Projects page (or under Quick actions on the dashboard) offers five ways to start. See [Starting a project](studio/new-project.md).
- **Open in Studio** on a finished transcription or synthesis project’s details page makes a Studio document from it.
- **Review in Studio** on a workflow that is waiting for its transcript review opens the transcript to correct it.

Click a Studio document in the Projects list to open it. Its address is `/studio/` followed by the document’s ID.

## The workspace

On a laptop or desktop screen the document fills the window, and each column scrolls on its own:

- **The top bar**: the document’s name with **Rename** beside it and the save status, your balance, the document’s main actions (for a narration **Synthesise all** and **Export**; for transcripts and subtitles an **Export** menu), **Notices** once the document has one, and the **⋯** menu (**More actions**) with **Duplicate**, **View project details**, **Show tips** and **Delete**.
- **The toolbar**: paragraph or heading, bold and italic, **Insert pause**, **Don’t narrate** and **Add to pronunciation library**. Pauses and pronunciation appear only in a narration. A timed document has a **Paragraphs** / **Cues** switch at the right end.
- **The text** in the middle (or, in the Cues view, the list of cues). In a narration, a coloured marker beside each paragraph shows its state.
- **The Outline** on the left, on wide screens, when the document has headings. Click a heading to go to it.
- **The right rail**, described below.
- **The transport bar** along the bottom: **Play**, **Play from the start** and how far through you are. A transcript’s audio controls sit here too.

## The right rail

Every kind of document has the same rail on the right (**Document panel**). Its sections, from the top:

- **Document**: the document’s settings, one row each. Every document has its **Language**; a narration also has **Quality**, **Voice**, **Export format** and **Pronunciations**. A change that would affect your takes waits for you to press **Apply**, and says what it will do first.
- In the Cues view, **Subtitles**: how the cues are laid out and the subtitle downloads.
- In a narration, **Takes** for the paragraph the cursor is in, and the **Exports** list at the bottom.
- In a transcript, **Audio** and the **Transcript tools**.
- In a transcript or a timed document, **Translations**.

## Saving

Your edits save as you go. The status beside the name says **Saving…**, **Saved** or **Unsaved changes**. If it says **Not saved**, Studio couldn’t save your latest edit. The document says “Your latest edits are not saved.” and what to do: change the text so it can be saved, or reload to go back to the saved version. If it says **Not saving**, the document was changed in another tab: reload to see the latest version.

Before anything paid starts, Studio saves your edits first, so the price is always for the text you see.

## Tips

When you start using Studio, a few tips open on each document you open, until you choose **Skip the tips** or **Got it**, or press Escape. While they are showing, **Tips** in the top bar opens them again. Once they are closed, choose **Show tips** in the **⋯** menu to see them again.

## Prices and charges

You pay only for what you choose to generate, at a price you see first. Anything that costs something shows its price on its button, such as **Synthesise · {{price.example_take}}**, and nothing is charged until you press it. If the price changes before you press (because you edited the text, say), Studio shows the new price and asks you to press again.

Editing, playing, exporting audio only and downloading transcripts and subtitles are free. How each paid action is charged is on [Billing & balance](billing.md#how-studio-charges).

> [!TIP]
> **Your balance is in the top bar**
>
> The balance pill in the top bar is live, and links to Billing. When your balance is too low for something, its button says so, with a **Top up** link.

## Notices

A transcription, alignment, translation or export can take a few minutes, and you don’t need to keep the page open. When one finishes or fails, a message pops up in the document and is kept under **Notices** in the top bar. If you’re not in the document when it finishes, your Projects page lists it under **Updates** until you open the document or dismiss the notice. Takes don’t send notices: their state shows beside each paragraph.

## Small screens

On a phone or any window narrower than a tablet, Studio documents are read-only: you can read them and play them, and the columns stack. Open the document on a larger screen to edit.

A document in **Recently deleted** is read-only too, until you restore it (you have {{limit.deleted_days}} days).

## Where next

- [Starting a project](studio/new-project.md): the five ways in, imports, Open in Studio and Review in Studio.
- [Narration](studio/narration.md): voices, paragraphs and takes, Synthesise all, pauses and pronunciation.
- [Transcripts and alignment](studio/transcripts.md): transcribing audio, correcting it, and aligning it for word timings.
- [Subtitles and translations](studio/subtitles.md): the Cues view, subtitle settings and translations.
- [Exports](studio/exports.md): audio, word timings and downloads.
- [How Studio charges](billing.md#how-studio-charges).
