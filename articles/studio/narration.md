---
title: Narration
slug: studio/narration
category: Studio
order: 30
audience: public
updated: 2026-12-22
description: "Narrate a Studio document paragraph by paragraph: voice and quality, takes and pinning, Synthesise all, pauses, headings, pronunciation and playback."
keywords: [narration, takes, synthesise all, voice, pronunciation]
search:
  description: "Narrate paragraph by paragraph: voice and quality, takes, pinning, Synthesise all, pauses, pronunciation and playback."
  keywords: [narration, narrate, text to speech, takes, studio]
  sections:
    - heading: The Document section
      description: Language, Quality and Voice for the whole document, applied with Apply.
      keywords: [document settings, language, quality, high fidelity, apply]
    - heading: Choosing a voice
      description: "Change voice: search, filter and listen to samples."
      keywords: [voice, change voice, sample, gender, style]
    - heading: Paragraphs and takes
      description: Synthesise a paragraph, play its takes and regenerate.
      keywords: [take, synthesise, regenerate, play take]
    - heading: What a take costs
      description: The price on the button, and how takes are charged.
      keywords: [price, take cost, pence, charge]
    - heading: Pinning a take
      description: Pin the take a paragraph plays and exports.
      keywords: [pin, pinned, choose take]
    - heading: What the colours mean
      description: Not synthesised, queued, synthesised, pinned, out of date, failed, locked.
      keywords: [colours, legend, out of date, failed, status]
    - heading: Locking a paragraph
      description: Lock a paragraph so it can't change and Synthesise all skips it.
      keywords: [lock, unlock, locked]
    - heading: Synthesise all
      description: Make takes for the whole document, a section or a selection at one price.
      keywords: [synthesise all, batch, whole document, section, selection]
    - heading: Limits on takes
      description: "{{limit.daily_takes}} takes a UTC day, {{limit.takes_in_progress}} at once, and the longest paragraph a take reads."
      keywords: [limit, daily limit, in progress, waiting, too long]
    - heading: Pauses
      description: Insert a pause between paragraphs.
      keywords: [pause, silence, gap, insert pause]
    - heading: Don’t narrate
      description: Keep text in the document without narrating it.
      keywords: [don't narrate, skip, silent, exclude]
    - heading: Pronunciation
      description: Add a word to your pronunciation library from the text.
      keywords: [pronunciation, add to pronunciation library, names, say]
    - heading: Playing the document
      description: Play the pinned takes in order from the transport bar.
      keywords: [play, player, listen, playback, transport]
---

Write or import your text, then have it read aloud one paragraph at a time, choosing the take you like for each.

## The Document section

The **Document** section at the top of the right rail holds the narration’s settings, one row each:

- **Language**: the language the text is read in.
- **Quality**: **Standard** or **High Fidelity**. High Fidelity isn’t covered by the free allowance, and some languages are read in Standard only.
- **Voice**: the voice’s name, a round button that plays a sample, and **Change voice**.
- **Export format**: the audio format your exports start with. It changes no take, so it applies at once.
- **Pronunciations**: the switch for **Use my pronunciation library**, and **Manage it**, which opens your library.

A take is made with the document’s language, voice, quality and pronunciation setting. So when you change the language, the quality or the pronunciation library switch, Studio doesn’t save it straight away: a bar under the section says what will happen, and you choose **Apply** or **Cancel**. A new voice is confirmed in its own dialog instead (below). Applying a change can put paragraphs that already have takes out of date, and cancels any takes still waiting to start. Changing a setting back makes those takes up to date again. If the voice can’t read a new language, the bar says which voice it changes to.

## Choosing a voice

**Change voice** opens **Choose a voice**. Search by name, filter by **Gender**, **Style** and **Language**, and play each voice’s sample. Nothing changes until you press **Use** with the voice’s name, which says first what the change will do to your takes. You can only choose a voice that reads the document’s language.

## Paragraphs and takes

Each paragraph is read on its own. A recording of a paragraph is a **take**, and you can make as many as you like until one sounds right.

1. Put the cursor in a paragraph. The **Takes** section in the right rail shows that paragraph: **Paragraph 3**, say, and its state.
2. Press **Synthesise**. The button shows the price (**Synthesise · {{price.example_take}}**), and pressing it is your go-ahead: you’re charged when the take is made, and a failed take costs nothing. From the coloured marker beside a paragraph, press Enter to get the same button in a dialog, **Synthesise paragraph 3?**.
3. The take appears in the list as **take 1**, with the voice and quality it was made with. While it waits it says **Waiting its turn**, **Queued** or **Being made**; until it starts you can **Cancel** it.
4. To try again, press **Regenerate**. The newest take is at the top.

Each take card has its own round play button, so you can compare takes without choosing one. A take shows the text it was made from; if you have edited the paragraph since, the changes are highlighted.

A paragraph can be up to {{limit.paragraph_chars}} characters long. Split a longer one to synthesise it.

## What a take costs

A take is priced on its characters: Standard is {{price.synthesis_standard}} and High Fidelity {{price.synthesis_high_fidelity}} per {{billing.step_chars}} characters. A single paragraph is usually well short of that, so the button shows the paragraph’s share to a tenth of a penny: {{billing.example_take_chars}} Standard characters show as {{price.example_take}}. A very short paragraph can show **<0.1p**.

Your balance is charged in whole pence, one step for every {{billing.step_chars}} characters your takes add up to. The details are on [Billing & balance](../billing.md#how-studio-charges).

> [!TIP]
> **Free Standard characters**
>
> With a payment card on file, the first {{free.synthesis_chars}} Standard characters every {{free.period_days}} days are free, and your takes use them first. The button still shows the full price; the line under it says how many of the characters your free allowance covers. High Fidelity is never free.

## Pinning a take

The pinned take is the one that plays and goes into your export. A paragraph’s first take is pinned for you. To use another, select it and press **Pin** (it reads **Pin take 2**, for example), or press P on the selected take. The up and down arrow keys move between takes.

Studio keeps the pinned take and the {{limit.other_takes_kept}} newest unpinned ones for each paragraph. When a new take finishes, older unpinned takes beyond that are removed.

If you edit a paragraph after pinning a take, or change a setting it was made with, the paragraph is **Out of date**. Its pinned take still plays and exports until you pin a newer one: a new take of a paragraph that already has one isn’t pinned for you.

## What the colours mean

The marker beside each paragraph, and the dot in the Takes heading, show the paragraph’s state. The ⓘ button in the Takes heading (**What the colours mean**) opens this list:

- **Not synthesised**: No take yet.
- **Queued**: A take is being made.
- **Synthesised**: Has takes, none chosen.
- **Pinned**: Plays and exports its chosen take.
- **Out of date**: Changed since its chosen take was made.
- **Failed**: The last take couldn't be made.
- **Locked**: Can't be edited, and Synthesise all skips it.

## Locking a paragraph

The padlock button (**Lock**) in the Takes heading locks the paragraph: its text can’t be edited, no take can be made of it, and Synthesise all skips it. Press it again to unlock. Lock a paragraph once you’re happy with it, so a stray edit can’t put it out of date.

## Synthesise all

**Synthesise all** in the top bar makes takes for many paragraphs at once. Choose what it covers:

- **Whole document**.
- **This section**: the section under the heading the cursor is in.
- **Selection**: the paragraphs you have selected.

It includes only paragraphs that need a take: those with no pinned take, and those out of date. Paragraphs with a take already on its way are left out. Before you confirm, it shows the price by quality (paragraphs, characters and price for each), what your free allowance covers, and any warnings. One button confirms the total: **Synthesise 12 paragraphs** followed by the price.

The warnings it can show:

- **Locked paragraphs are skipped.**
- **Paragraphs over the length limit are skipped.** Split them to include them.
- **Some takes will wait their turn and start as others finish.**
- **Your balance is too low for this.** With a **Top up** link.
- **You’ve reached today’s limit on takes.** With the time it resets.
- **This voice can’t read this language right now. Choose another voice.**

The last three stop the batch until they’re resolved; the others only tell you what will happen. When every paragraph in your choice is up to date, it says **Every paragraph here is up to date.**

## Limits on takes

- Up to {{limit.takes_in_progress}} takes can be queued or in progress at once. More can be asked for: the extra ones show **Waiting its turn** and start as others finish.
- Up to {{limit.daily_takes}} takes a day. The count resets at midnight UTC; Studio shows the time in your own time zone.
- Up to {{limit.paragraph_chars}} characters a paragraph.

## Pauses

**Insert pause** adds a silence between paragraphs. Select the pause to set its length in **Pause length (seconds)**: from {{pause.min}} to {{pause.max}}, starting at {{pause.default}}.

Pauses cost nothing: they are never part of a take, so changing one doesn’t put a paragraph out of date. Pauses in a row add up, to at most {{pause.max}}. A pause before the first paragraph or after the last one is left out of playback and exports.

## Headings

Choose **Heading 1**, **Heading 2** or **Heading 3** from the toolbar’s first menu. A heading is read in the same take as the paragraph after it, so it has no take of its own and its characters are part of that paragraph’s price. A heading with no paragraph after it isn’t read. Headings also make the Outline, and the sections that Synthesise all’s **This section** covers.

## Don’t narrate

**Don’t narrate** in the toolbar keeps a paragraph in the document but leaves it out of the narration: it has no take, no price, and isn’t played or exported. Use it for notes to yourself, or text that is only for the page.

## Bold and italic

**Bold** and **Italic** are for how the text looks. They don’t change how it is read, and adding or removing them doesn’t put a take out of date.

## Pronunciation

To teach Studio how to say a name or a word, select it and press **Add to pronunciation library** in the toolbar. The library’s own dialog opens with the word filled in. Words in your library are marked in the text; hover over one to see its entry.

Your library is used while **Use my pronunciation library** is on in the Document section. A paragraph whose take was made before you added or changed one of its words is out of date: regenerate it to hear the new pronunciation. More about the library is in [Speech synthesis](../synthesis.md#pronunciation-library).

## Playing the document

The transport bar at the bottom plays the pinned takes in order, with your pauses between them:

- **Play** starts from the paragraph the cursor is in, and **Pause** stops. Press Play again to carry on from where you paused.
- **Play from the start** starts at the first paragraph.
- While it plays, click a word to play from there.
- When you come back to a document, **Resume from paragraph 4** (for example) picks up where you stopped.

The paragraph being read is highlighted, and so is the word, in the languages [alignment](../alignment.md) supports. The bar shows how far through you are. Paragraphs with no take yet are skipped, and the bar says which. Playing is free.

## Lines that read differently

A take reads the paragraph’s text as it is, so two things in a paragraph can change how it is read:

- A line that starts with `#` and a space is read as a heading. Make it a heading, or remove the `#`.
- A paragraph that starts with a `---` line can be skipped when it is read. Remove the line, or put text before it.
