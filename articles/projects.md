---
title: Projects
slug: projects
category: Account & billing
order: 10
audience: public
updated: 2026-12-22
description: "Your VocaSync Studio documents and API projects in one list: filters, Recently deleted, details pages and downloads, opening API work in Studio, workflows, and how Studio work appears in the API."
keywords: [projects, Studio documents, recently deleted, artifacts, downloads, workflows, API]
search:
  description: "Studio documents and API projects in one list: details pages, Recently deleted, workflows, and Studio work in the API."
  keywords: [projects, jobs, status, artifacts, downloads]
  sections:
    - heading: The project list
      description: Every Studio document and API project, with filters.
      keywords: [project list, filter, type, status, timed]
    - heading: Recently deleted
      description: "Restore a deleted document within {{limit.deleted_days}} days."
      keywords: [recently deleted, restore, delete]
    - heading: A document’s details page
      description: "Work on this document: every run, its status and its charge."
      keywords: [details, runs, work on this document, open in studio]
    - heading: Lifecycle & status
      description: Pending, processing, completed, and failed states.
      keywords: [status, lifecycle, pending, processing, failed]
    - heading: Workflows
      description: API workflow bundles in the dashboard, and Review in Studio.
      keywords: [workflows, bundle, review in studio, approve]
    - heading: Studio and the API
      description: How Studio documents and their runs appear in the v1 API.
      keywords: [api, v1 projects, "404", "403", jobs, studio]
---

Your Studio documents and the projects you run over the API, in one place: how to find them, what their pages show, and how they relate.

## The project list

**Projects** in the sidebar lists your Studio documents and your API projects together, newest created first. Search by name or UUID, and open **Filters** to narrow the list:

- **Type**: Studio, Alignment, Synthesis, Transcription or Translation.
- **Status**: Pending, Processing, Completed or Failed. A status belongs to an API project; a Studio document has none of its own, so a status filter lists API projects only.
- **Source**: API or Web.

A Studio document’s type says how it was started: **Narration** (Blank or Import a document), **Transcript** (Start from audio), **Script alignment** (Align my audio to a script) or **Subtitles** (Import subtitles). A **Timed** marker joins it once the document has word timings. A narration also shows how many of its paragraphs are pinned, out of date or failed.

Click a document to open it in Studio, or an API project to open its details page. A document’s row has Rename, Duplicate and Delete; an API project’s row has a download button and Delete. New work starts from **New project**: see [Starting a project](studio/new-project.md).

When a document’s transcription, alignment, translation or export finishes or fails, a note appears under **Updates** at the top of the list, with **Open** to go to the document.

## Recently deleted

Deleting a Studio document moves it to **Recently deleted** (the button beside the search box). It stays there for {{limit.deleted_days}} days, and **Restore** puts it back in your projects as it was. After {{limit.deleted_days}} days the document and its files are removed for good.

An API project has no Recently deleted: deleting one removes it and its files straight away, and it can’t be undone.

## A document’s details page

In Studio, open the **More actions** menu (“⋯”) in the top bar and choose **View project details**. The page shows the document’s type and UUID, **Open in Studio**, and **Work on this document**: its transcriptions, alignments, translations and exports, newest first. Each line shows:

- What it was, such as Alignment, a translation into a language, or an export with its format and whether it has word timings.
- Its status: **Queued**, **Running**, **Finished** or **Failed**.
- Its charge: the amount charged, the amount it will cost when it finishes, **Free**, or **Not charged** for one that failed.
- Download buttons for its files once it has finished: a transcript’s .txt and .json, an alignment’s or translation’s JSON, SRT and VTT, an export’s audio (and its per-paragraph ZIP and word timings when you asked for them).

Takes are not listed here: they live with their paragraphs in Studio. A document in Recently deleted still has its details page, with a note to restore it before you edit it again.

## An API project’s details page

A project you started through the API (a single synthesis, alignment, transcription or translation) has its own page: its status, its input files, its job’s progress, and its artifacts. From the header you can:

- Copy its UUID.
- **Retry Job** when it failed and can be retried.
- Make a follow-on project: **Generate Alignment** for a finished synthesis in a language that can be aligned, or **Translate** for a finished alignment.
- **Open in Studio** for a finished transcription or synthesis (see below).
- Rename it, make a [publishable key](publishable-keys.md) for it, or delete it, from the “⋯” menu.

A project that is a stage of a workflow says so at the top, with a link to the workflow. One made in Studio as part of a document says “This was made in Studio as part of a document. Its next steps are in the document.”, with a link to open the document.

## Lifecycle & status

An API project moves through clear states you can watch in real time:

- **Pending**: queued and waiting to start.
- **Processing**: running, with stage labels and progress for work split into chunks.
- **Completed**: finished, with artifacts ready to download.
- **Failed**: see [Troubleshooting](troubleshooting.md) for what to do next; failed work isn’t charged.

## Artifacts & downloads

A completed API project produces downloadable artifacts, depending on the service:

- **Synthesis**: audio as {{list.output_formats}}.
- **Alignment**: JSON, SRT and WebVTT.
- **Transcription**: TXT and JSON.
- **Translation**: JSON, SRT and WebVTT.

Download from the project’s page or its row in the list, or share artifacts publicly with [publishable keys](publishable-keys.md). Files are stored until you delete the project. A Studio document’s files are downloaded from Studio or its details page: see [Exports](studio/exports.md).

## Opening API work in Studio

A finished transcription or synthesis project that isn’t part of a workflow has **Open in Studio** on its details page. It makes a new Studio document linked to the project and opens it:

- A **transcription** opens as a transcript, with its speakers and word timings, and its audio when it’s available, ready to correct, align and translate.
- A **synthesis** opens as a narration with its text and its voice, language and quality. Its paragraphs have no takes yet: the project’s audio is one joined file, so each paragraph needs a take of its own.

The project itself stays exactly as it was, and pressing Open in Studio again opens the same document, unless you have deleted it: then a new one is made.

## Workflows

**Workflows** in the sidebar lists your bundles: [Subtitling](subtitling.md), [Subtitle Base](subtitle-base.md), [Quick Translate](quick-translate.md) and [Dub-Prep](dub-prep.md). New bundles are started through the API; in the dashboard, the same steps are actions on a Studio document. Each bundle opens its own page, which tracks its stages as they run. The stages’ own projects are listed there rather than in Projects.

A bundle that pauses for you to check its transcript shows **This workflow is waiting for your review** on its page, with two choices:

- **Review in Studio** opens the transcript as a Studio document. Correct it against the audio, then choose **Approve & continue**. The workflow carries on with the transcript as you leave it.
- **Approve without changes** sends it on exactly as it was heard.

## Studio and the API

Studio documents belong to the dashboard, but the work they run uses the same services as the API, so some of it shows up there. If you use both, this is what to expect:

- A Studio document’s UUID is not an API project. Every `/v1/projects/{uuid}` route answers `404 Not Found` for it.
- Each transcription, alignment, translation or export a document runs is a project of its own, and those appear in `GET /v1/projects` with `source` set to `web`.
- An export is reported as `synthesis` (its project type, and its job’s `jobType` on `GET /v1/jobs/{id}`).
- A Studio run’s job can’t be cancelled through the API: `DELETE /v1/jobs/{id}` answers `403 Forbidden` with “{{message.run_not_cancellable}}”
- Studio work never sends [webhooks](webhooks.md). You hear about it in Studio, under Updates on the project list, and by email (see [Account & notifications](account.md)).

> [!NOTE]
> **Takes are not projects**
>
> The takes you make while narrating are not projects or jobs, so they never appear in the API.
