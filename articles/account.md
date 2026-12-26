---
title: Account & notifications
slug: account
category: Account & billing
order: 30
audience: public
updated: 2026-12-26
description: Manage VocaSync security (passkeys, sessions), notification preferences, and support tickets.
keywords: [account, security, passkeys, notifications, support]
search:
  description: Passkeys and sessions, notification preferences, support tickets and closing your account.
  keywords: [account, security, passkeys, notifications, support]
  sections:
    - heading: Notification preferences
      description: Choose which emails VocaSync sends, including low-balance alerts and Studio emails.
      keywords: [notifications, email, low balance, alerts, studio]
    - heading: Support tickets
      description: Open a ticket by category; replies by email.
      keywords: [support, ticket, help, contact]
    - heading: Deleting your account
      description: "Delete your account from Settings: the 7-day window, your balance, and what is kept."
      keywords: [delete, account, close, cancel, balance, privacy]
---

Secure your account, choose what you're notified about, and get help when you need it.

## Security & sessions

Under **Settings**, the **Account** tab is where you manage how you sign in and keep your account secure:

- Add or remove passkeys, and update your password.
- Review active sessions and sign out of devices you don’t recognise.

Your [API keys](api-keys.md) have their own **API Keys** tab.

## Notification preferences

Choose which emails VocaSync sends you under **Settings**, **Notifications**:

- **Project completed** and **Project failed**.
- **Low balance alert**, at a threshold you choose, so you can top up before running out.
- **Transcript ready to review**, when a workflow pauses for you to check its transcript.
- **Support replies** and **Ticket resolved or closed**.
- **API key activity**, when a key is created, deleted or changes status.

In Studio, a document’s transcription, alignment, translation or export sends its completed or failed email, following the same two settings, only when no Studio page has the document open. If you have it open, you see the news there instead. Every run that finishes or fails also leaves a notice on the document, and your Projects page lists it under Updates until you open the document or dismiss it. No email is sent while the document is in Recently deleted. The email links to the document in Studio. Takes never send a notification.

## Support tickets

Need help? Open a ticket from the **Support** page: give it a subject and pick a category (Billing, Technical, Account or Other). You can add context to speed up triage: a receipt or payment reference for billing, a related project for a technical question, or a reference of your own. Replies arrive by email and in the dashboard.

You can also reach us directly at [support@vocasync.io](mailto:support@vocasync.io).

## Deleting your account

You can delete your account yourself. Go to **Settings** and open **Account**, then use the Delete account card at the bottom.

- **7 days to change your mind.** Your account closes straight away, and your API keys stop working. Deletion starts after 7 days. To cancel, sign in and choose Cancel deletion before then.
- **Unfinished work.** Your unfinished workflows (those waiting for your review too) and jobs are stopped, their projects marked failed, and your queued Studio takes are cancelled. Cancelling the deletion doesn't restart them. Money reserved for unfinished workflows goes back to your balance when you ask to delete, so it’s part of the balance you give up. To keep it, ask us for a refund before you ask to delete.
- **Your balance.** If you have a balance, you choose first. Ask us for a refund, and delete once it is zero. Or tick the box to give the balance up and carry on.
- **What is deleted.** Your projects and Studio documents, files and outputs, API keys, pronunciation libraries, support tickets, settings, and your sign-in and Stripe records.
- **What is kept.** One billing summary with no name or email, for 6 years from the end of the financial year. Stripe’s payment records. Email delivery logs for up to 400 days, and suppression entries so we do not email an address that has opted out.

The [Privacy Policy](https://vocasync.io/privacy-policy) has the full detail. If you cannot sign in, email [support@vocasync.io](mailto:support@vocasync.io).
