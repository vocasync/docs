---
title: Publishable keys
slug: publishable-keys
category: Developers
order: 30
audience: public
updated: 2026-09-02
description: Share VocaSync artifacts publicly with scoped, revocable publishable keys — no API secret exposure.
keywords: [publishable key, public access, share artifacts, pk_]
search:
  description: Scoped, revocable keys for public, read-only artifact access.
  keywords: [publishable, public, pk_, share, artifact]
  sections: []
---

Expose finished artifacts to the public safely — without ever sharing your API secret.

## What they’re for

Sometimes you want a browser, a player, or a third party to fetch an artifact — a synthesized audio file or a subtitle track — without authenticating as you. A publishable key (prefixed `pk_`) grants scoped, read-only public access to a project’s artifacts.

> [!WARNING]
> **Publishable, not secret**
>
> Unlike an [API key](api-keys.md), a publishable key is meant to be visible (e.g. in a web player). It can only read the artifacts it’s scoped to — it cannot create jobs, spend your balance, or touch the rest of your account.

## Managing keys

- Each key is scoped to a project and shows its prefix.
- Toggle a key’s status or revoke it at any time.
- Last-used time is tracked so you can spot stale keys.

## Via the API

Publishable keys authenticate public artifact requests. See the [API reference](https://vocasync.io/api-reference) for how to fetch artifacts with a publishable key, and [Integrations](integrations.md) for where this fits in the official plugins.
