---
title: Getting started
slug: getting-started
category: ""
order: 20
audience: public
updated: 2026-12-22
description: Create a VocaSync account, add a card for the free allowance that renews every {{free.period_days}} days, narrate your first paragraph in Studio, and find your way around the dashboard.
keywords: [sign up, free tier, free allowance, first narration, Studio, onboarding]
search:
  description: Create an account, add a card for the free allowance, narrate your first paragraph in Studio, and find your way around.
  keywords: [sign up, account, first narration, studio, onboarding]
  sections:
    - heading: Creating an account
      description: Sign up with a passkey or an email and password.
      keywords: [passkey, password, register, sign in]
    - heading: The free tier
      description: "{{free.alignment_minutes}} alignment minutes and {{free.synthesis_chars}} Standard synthesis characters every {{free.period_days}} days with a card on file."
      keywords: [free tier, free allowance, free, card, "{{free.period_days}} days"]
    - heading: Your first narration
      description: New project, Synthesise a paragraph, pin a take and export, step by step.
      keywords: [first project, new project, narration, synthesise, export]
    - heading: Around the dashboard
      description: What each sidebar item is for.
      keywords: [sidebar, dashboard, navigation, menu]
---

From sign-up to your first narrated paragraph in a few minutes.

## Creating an account

Head to [sign up](https://vocasync.io/sign-up) and create an account. VocaSync supports two ways to sign in:

- **Passkey**: the quickest and most secure option. Your device (fingerprint, face or screen lock) is the key, so there’s no password to remember or leak.
- **Email & password**: a traditional account, with your email verified during sign-up.

You can add a passkey later and manage both methods at any time from [Account & notifications](account.md).

## The free tier

Add a payment card on the **Billing** page and your account gets a free allowance that renews every {{free.period_days}} days. Nothing is charged to the card for it:

- **{{free.alignment_minutes}} minutes** of forced alignment.
- **{{free.synthesis_chars}} characters** of Standard speech synthesis.

The allowance works the same in Studio as over the API: your first Standard characters each period are free, and so are your first minutes of alignment, including the word timings of an export. High Fidelity synthesis, transcription and translation are never part of the free allowance; they draw on your balance. See [Billing & balance](billing.md) for how the {{free.period_days}}-day period runs and how everything is charged.

## Your first narration

Your work in the dashboard happens in Studio. To get a feel for it, narrate some text:

1. Open **Projects** from the sidebar and choose **New project**.
2. Choose **Blank** to write or paste your text, or **Import a document** to bring it in from a file. The document opens in Studio.
3. In the **Document** section of the panel on the right, pick the **Quality** (Standard or High Fidelity) and a voice: press the round button beside the voice’s name to hear a sample, or choose **Change voice** to browse them all. Press **Apply** to confirm a change.
4. Put the cursor in a paragraph. The panel shows its **Synthesise** button with the price on it. Press it to make a take.
5. When the take is ready, play it with its round play button. Happy with it? Press **Pin**. Not quite? Make another take and pin the one you prefer.
6. Choose **Export** in the top bar. The export is the takes you chose, joined in order, and its files appear under **Exports** in the panel when they’re ready.

> [!TIP]
> **You see the price before you press**
>
> Anything that costs something shows its price on the button, and a failed take costs nothing. Editing your text is free, and so is an export of the audio alone.

Edits save as you go. The first time you open Studio, a few tips walk you through it. For the whole tour, see the [Studio overview](studio.md) and [Narration](studio/narration.md).

## Around the dashboard

The sidebar takes you to:

- **Dashboard**: your balance, what’s left of your free allowance, your recent projects and a New project button.
- **Projects**: your Studio documents and API projects in one list, newest first. A document opens in Studio from here. See [Projects](projects.md).
- **Workflows**: the bundles you started through the API, with their stages, and any waiting for you to review the transcript.
- **Pronunciations**: your pronunciation library, so names and terms are said the way you want in your narrations.
- **Billing**: top up your balance, add or change your card, and see your usage and payments.
- **Support**: open a ticket and follow its replies.
- **Settings**: your account and sign-in, API keys, and email notifications.

Studio itself has no sidebar item: you reach a document from **Projects**, or by starting a new one.

## Where to go next

- [Starting a project](studio/new-project.md): every way to start a document, from text, audio or subtitles.
- [Transcripts and alignment](studio/transcripts.md): transcribe audio, correct it and get word timings.
- [Billing & balance](billing.md): how top-ups, the free allowance and charges work.
- [API keys & authentication](api-keys.md): drive VocaSync from your own code.
