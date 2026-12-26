---
title: Billing & balance
slug: billing
category: Account & billing
order: 20
audience: public
updated: 2026-12-26
description: "VocaSync pay-as-you-go billing: balance top-ups, the rolling free allowance, how Studio and the API charge, refunds, usage tracking and volume pricing."
keywords: [billing, balance, pay as you go, free tier, top up, Studio charges]
search:
  description: Pay-as-you-go top-ups, the free allowance, API and Studio charges, refunds and usage.
  keywords: [billing, balance, top up, pay as you go, receipt, invoice]
  sections:
    - heading: The free tier
      description: "The free allowance with a card on file, every {{free.period_days}} days."
      keywords: [free tier, free allowance, card, "{{free.period_days}} days"]
    - heading: Charges & refunds
      description: When API services and workflow bundles are charged and refunded.
      keywords: [charge, refund, failed, bundle, expiry]
    - heading: How Studio charges
      description: "Every take billed in {{billing.step_chars}}-character steps, owed balances, runs charged their quote, aligned exports."
      keywords: [studio, takes, owed, steps, quote, export]
    - heading: Studio rates
      description: What each kind of Studio work costs.
      keywords: [rates, price, per minute, "per 1,000 characters", studio]
    - heading: Volume pricing
      description: Discounted rates for high-volume alignment and synthesis.
      keywords: [volume, enterprise, discount, sales]
---

Pure pay-as-you-go: top up your balance and spend it as you go. No subscriptions.

## How you pay

VocaSync is pay-as-you-go: you top up an account balance and each service deducts from it as you use it. There are no recurring subscriptions, and your balance doesn’t expire. A top-up can be any amount from {{billing.min_top_up}} to {{billing.max_top_up}}. Payments are handled securely by Stripe, which sends you a receipt for every top-up. Your top-ups are listed under Payments on the Billing page.

## The free tier

With a payment card on file, your account gets a free allowance for every {{free.period_days}}-day period:

- **{{free.alignment_minutes}} minutes** of forced alignment.
- **{{free.synthesis_chars}} characters** of Standard speech synthesis.

It’s a rolling allowance, not a calendar period. The first period starts when you sign up; adding a card doesn’t start or reset it. Once {{free.period_days}} days have passed, the full allowance is back, and your next use starts a new {{free.period_days}}-day period. The Billing page shows what’s left and when the current period ends. Allowance you don’t use doesn’t carry over.

The allowance applies in Studio as it does over the API. Free Standard characters are used first for your takes, and free alignment minutes are used first for alignment in Studio and for an Export with word timings. Studio says so when the free allowance covers part of what you’re about to make. High Fidelity synthesis, transcription and translation are never part of the free allowance.

## Charges & refunds

A standalone service started through the API (a synthesis, alignment, transcription or translation) is charged when it completes successfully. If it fails, you’re not charged.

A workflow bundle is charged upfront when it starts, at its bundle rate. If a stage fails, the bundle stops: the stages that finished are charged at their standalone rates, and the rest of what you paid goes back to your balance. A bundle still running {{billing.bundle_expiry_days}} days after it started is refunded the same way. A bundle isn’t expired while it waits for you to review its transcript.

Top-ups and unused balance aren’t refunded, with one exception: if you want to delete your account, you can ask us to refund your balance before you delete it. See [Deleting your account](account.md#deleting-your-account).

> [!TIP]
> **Failures cost nothing**
>
> Failed work isn’t charged, in Studio or over the API.

## How Studio charges

In Studio you pay only for what you choose to generate, at a price you see first: anything that costs something shows its price on the button, and nothing is charged until you press it.

- **Every take is billed**, whether or not you pin it. Pinning only chooses which take plays and exports.
- **Synthesis is charged in {{billing.step_chars}}-character steps.** As each take is made, its characters are added to a running count for its quality, and every {{billing.step_chars}} characters completed is charged as one step ({{price.synthesis_standard}} for Standard, {{price.synthesis_high_fidelity}} for High Fidelity). The characters left over carry on to your next take, so at most {{billing.max_pending_chars}} characters per quality are ever waiting to be charged. The price on a paragraph’s button is its share of that, rounded to a tenth of a penny, and over time you’re never charged more than the exact shares add up to, before rounding.
- **Failed or cancelled takes are free.** A take is charged only when it’s made.
- **If your balance runs short** while a take is being made, the take is still delivered, and the amount is owed. It’s settled automatically at your next top-up, and until then Studio asks you to top up before it makes more takes.
- **Transcription, alignment, translation and Export with word timings** are charged the price on their button when they finish. If the price has changed since you looked (say, after an edit), Studio shows the new price and asks you to press again. If one fails, it’s not charged.
- **An Export with word timings is charged every time**, as alignment of the exported audio, because each export aligns the audio it has just assembled.
- **Free**: editing your text, playback, Export audio only, and downloading transcripts, subtitles and finished files.

Each charge appears in your usage history, and a document’s runs show what they cost on its details page (see [Projects](projects.md)). For what each action does, see the [Studio overview](studio.md).

## Studio rates

| What | Price |
| --- | --- |
| A take, Standard | {{price.synthesis_standard}} per {{billing.step_chars}} characters |
| A take, High Fidelity | {{price.synthesis_high_fidelity}} per {{billing.step_chars}} characters |
| Transcription | {{price.transcription}} per minute of audio |
| Alignment | {{price.alignment}} per minute of audio |
| Translating a transcript | {{price.transcript_translation}} per minute of audio, per language |
| Translating other text | {{price.text_translation}} per 1,000 characters, per language |
| Export with word timings | Alignment of the exported audio ({{price.alignment}} per minute), every time |
| Export audio only | Free |
| Editing, playback and downloads | Free |

Per-minute prices are worked out on the audio’s length, rounded up to the next {{billing.step_seconds}} seconds, with a {{billing.min_seconds}}-second minimum, and the total is rounded up to the whole penny. Translating a transcript made from its audio is priced per minute; any other text (a narration, imported subtitles, a script you aligned) is priced per 1,000 characters translated, rounded up. See [pricing](https://vocasync.io/pricing) for the API’s rates and the workflow bundles.

## Usage tracking

The **Billing** page has three tabs:

- **Overview**: your balance, whether a card is on file, what’s left of your free allowance and when the period ends, and the price list.
- **Usage History**: each charge with its date, service, amount used, whether the free allowance covered it, and its cost. Studio’s synthesis steps and runs are listed here too. Free characters your Studio takes use aren’t listed: only the paid steps are.
- **Payments**: your top-ups.

## Low-balance alert

VocaSync emails you when your balance drops below a threshold, so you can top up before you run out. It’s on for new accounts; choose the threshold, or turn it off, under **Settings**, **Notifications**. You get at most one alert a day. See [Account & notifications](account.md).

## Volume pricing

Running high volumes of alignment or synthesis? Discounted rates are available: reach out at [sales@vocasync.io](mailto:sales@vocasync.io). See [pricing](https://vocasync.io/pricing) for current per-service rates.
