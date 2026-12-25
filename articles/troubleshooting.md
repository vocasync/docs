---
title: Troubleshooting
slug: troubleshooting
category: Reference
order: 20
audience: public
updated: 2026-12-22
description: Fixes for the problems VocaSync users hit most — failed jobs, language mismatches, low balance, and webhook delivery.
keywords: [troubleshooting, failed job, language mismatch, low balance, webhook delivery]
search:
  description: Fixes for failed jobs, language mismatches, low balance, webhooks and Studio messages.
  keywords: [troubleshooting, problems, errors, fixes, help]
  sections:
    - heading: Language mismatch
      description: Match the selected language to the spoken audio.
      keywords: [language, mismatch, wrong language, detect]
    - heading: Language required
      description: "422 VALIDATION_ERROR with details.code LANGUAGE_REQUIRED: pass the language for short dub-prep text."
      keywords: [language_required, "422", dub-prep, short text]
    - heading: The selected voice is unavailable
      description: "SYNTHESIS_VOICE_UNAVAILABLE: choose a different voice."
      keywords: [synthesis_voice_unavailable, voice unavailable, voice]
    - heading: Studio
      description: "What Studio's messages mean and what to do: limits, balance, imports, saving."
      keywords: [studio, daily limit, not saved, import refused, price changed]
---

Quick fixes for the issues people hit most often.

## A job failed

Failed projects show an error message and guidance describing what went wrong and whether the job can be retried. Failed work isn’t charged, and a retryable job can be re-run from the project.

Work done in Studio (a transcription, alignment, translation or export of a document) has no retry on its project page: open the document and start it again there. A run that didn’t finish isn’t charged.

> [!TIP]
> **Read the guidance first**
>
> The failure card explains the specific cause — start there before re-submitting, so you don’t hit the same error twice.

## Language mismatch

Alignment and transcription are language-specific. If a job fails or the output looks wrong, confirm the language you selected matches the spoken audio. For transcription, try setting the language explicitly instead of relying on auto-detect, and check that the content is one of the [supported alignment languages](alignment.md).

## Language required

**Meaning.** A dub-prep request came back as a 422 `VALIDATION_ERROR` whose `details.code` is `LANGUAGE_REQUIRED`.

**Cause.** The text was too short to detect its language and no `language` was passed. Dub-prep aligns the audio it generates, so it asks rather than guessing.

**Fix.** Pass `language` explicitly (for example `en`), or send longer text. See [Language handling](synthesis.md#language-handling).

## The selected voice is unavailable

**Meaning.** The job failed with `SYNTHESIS_VOICE_UNAVAILABLE`: the voice chosen for the project can’t be used right now, so the audio wasn’t generated. Failed work isn’t charged.

**Cause.** The voice was withdrawn or became unavailable after the project was created.

**Fix.** Choose a different voice and start a new synthesis. Call `GET /api/v1/synthesis/info` for the voices available now (see [Voice catalogue endpoint](synthesis.md#voice-catalogue-endpoint)). If you need this particular voice, contact support.

## Low balance

If a job won’t submit, your balance and free allowance may be used up. Top up on the Billing page, and set a low-balance alert in [notification preferences](account.md) so you’re warned ahead of time. See [Billing & balance](billing.md) for details. For Studio, see [Studio](#studio) below.

## Webhooks aren’t arriving

- Confirm your endpoint is publicly reachable and returns a 2xx quickly.
- Check you subscribed to the right events and that the webhook isn’t filtered out.
- Verify the [signature](webhooks.md) correctly — a verification failure on your side looks like a missing delivery.
- Make handling idempotent so retried deliveries are harmless.
- Work done in Studio sends no webhooks. Only projects and workflows you start through the API do.

## Studio

What Studio’s messages mean, word for word, and what to do. See [Studio overview](studio.md) for how Studio works.

**“{{message.balance_short}}”**

Your balance can’t pay the price on the button. Choose **{{message.top_up}}** beside the message. If a take finishes when your balance can’t pay for it, you still get the take and the amount is owed; it is settled from your next top-up. See [Billing & balance](billing.md).

**“{{message.daily_limit}}”**

You can make up to {{limit.daily_takes}} takes a day, counted in UTC. Wait for the reset, or work on pinning and editing meanwhile.

**“{{message.takes_waiting}}”**

You can have up to {{limit.takes_in_progress}} takes queued or being made at once. Extra ones wait their turn (“{{message.take_waiting}}”) and start as others finish, without you doing anything.

**“{{message.paragraph_too_long}}”**

One take reads at most {{limit.paragraph_chars}} characters. {{message.synthesise_all}} leaves longer paragraphs out: split them into shorter paragraphs, then synthesise.

**“{{message.voice_unavailable}}”**

Choose **Change voice** in the Document section and pick a voice that reads the document’s language. A take that fails this way (“{{message.take_unavailable}}”) costs nothing.

**“{{message.take_rate_limited}}”**

Studio couldn’t make the take just now. Nothing was charged; try it again in a few minutes.

**“{{message.price_changed}}”**

The price changed between showing it and your press. Nothing was charged: check the new price and press again. An export may say “{{message.export_price_changed}}” for the same reason.

**“{{message.export_unpinned}}”**

An export joins the takes you chose, so every paragraph needs a pinned take. The Export dialog lists the paragraphs without one (“Choose a take for each paragraph first: …”): pin a take in each, or mark a paragraph **{{message.dont_narrate}}**.

**“{{message.conflict}}”**

The same document is open in another tab or window, and the other one saved first. Press **{{message.reload}}** to see the latest version, and keep the document open in one place.

**“{{message.not_saved}}”**

The top bar shows this when your latest edits were refused, and the editor says “{{message.not_saved_title}}” Change the text so it can be saved (a document holds up to {{limit.document_chars}} characters and {{limit.document_blocks}} paragraphs, headings and pauses: split a longer one into two documents), or choose **{{message.reload_saved}}**. “{{message.retrying}}” is different: Studio keeps trying on its own.

**“{{message.document_too_long}}”**

Split the text into two documents.

**“{{message.import_too_big}}”**

Imports are limited to {{limit.import_mb}} MB a file, {{limit.document_chars}} characters and {{limit.document_blocks}} paragraphs, headings and pauses. Split the file and import the parts as separate documents.

**“{{message.import_pdf}}”**

Studio can’t read PDFs. Save the document as .docx, .odt or plain text from the program that made it, then import that. Other file types are refused the same way, with the list of supported files.

**“{{message.align_language}}”**

Alignment works only in the alignment languages (see [Forced alignment](alignment.md)). If the document’s language is set wrongly, change it in the Document section. A narration’s export says “{{message.timings_unavailable}}” for the same reason; export audio only instead.

**“{{message.read_only_screen}}”**

Studio is read-only on small screens. Open the document on a larger screen to edit it.

**“{{message.deleted_note}}”**

A deleted document can be read but not edited. Restore it from **{{message.recently_deleted}}** on your Projects page within {{limit.deleted_days}} days.

**“{{message.not_found}}”**

The link is wrong, the document was removed for good, or it belongs to another account. Check you’re signed in to the right one.

## Still stuck?

Open a support ticket from the dashboard or email [support@vocasync.io](mailto:support@vocasync.io) — include the project reference so we can look into it quickly. See [Account & notifications](account.md) for how tickets work.
