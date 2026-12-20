---
title: How documents are categorized, tagged and addressed
category: [project]
tags: [governance, versioning, contributors, maintainers]
slug: knowledge-taxonomy
excerpt: >-
  Documentation governance for the Stewardship Standard and its sibling repos:
  how every document is categorized, tagged, addressed and given a lifecycle
  status. It separates what a document is from what it is about, and records
  who owns it and when it was last reviewed, so readers can tell whether to
  trust it.
status: current
owner: caitlin
last-reviewed: 2026-12-20
---

# How documents are categorized, tagged and addressed

This is the canonical copy. `cinderlit/quantifiedly` and `cinderlit/quantified-estate` carry copies of this file and of `vocabulary.yaml`. Change this copy first, then copy it across.

## Categories

Each document gets one primary category, and at most one secondary. The first value in `category` is the primary.

| Slug | Name | Holds |
|---|---|---|
| `standard` | Standard and Specifications | Normative, versioned text: specs, conformance rules, layer matrices |
| `concepts` | Concepts and Explainers | Informative text: overviews, glossaries, essays on why, models, design-system reference |
| `practice` | Practice and Guides | Applying the standard: kits, checklists, templates, how-tos, runbooks |
| `cases` | Cases and Examples | Worked examples, conformance claims, anonymized case studies |
| `decisions` | Decisions and Records | Design decisions, reviews, audits, research captures, release notes |
| `project` | Project and Operations | Repo-internal: governance, status, roadmap, voice guide, agent prompts |

How to choose:
- Analysis that defines a model goes in `concepts`. Analysis that records a choice goes in `decisions`.
- Teaching someone to apply the standard goes in `practice`.
- A worked example is always `cases`, even when it also teaches.

## Tags

Tags describe the content. Categories describe the kind of document. Every tag comes from [`vocabulary.yaml`](vocabulary.yaml), in five buckets:
- **tools**: platforms and software
- **domains**: subject areas
- **methods**: processes and techniques
- **audiences**: who the document is for
- **anchors**: QSM's own terms

Rules:
- Use 2 to 8 tags. A `cases` document needs at least 5.
- Never use a category name as a tag. Never use a format word (spec, guide, case-study) as a tag.
- No synonyms. `vocabulary.yaml` lists the rejected forms and the tag to use instead.
- To add a tag, add it to the canonical `vocabulary.yaml` in its own commit, then use it.

## Slugs and paths

- A slug is lowercase a-z, 0-9 and hyphens only, 2 to 6 words, and unique within its repo.
- No dates, except in documents that are dated by nature (reviews, audits), which end in `-yyyy-mm-dd`. Versions are written `v1-3-0`.
- The slug is the document's address. Existing files keep their names, because spec filenames are cited by DOI and other tools read root files by name. The slug lives in front matter.
- New documents go in `docs/<category>/<slug>.md`. Specs stay in `specs/`.

## Front matter

```yaml
---
title: QSM Fiduciary AI Interface
category: [standard]            # 1 or 2; the first is primary
tags: [qsm-fai, fiduciary-ai, conformance, implementers]
slug: qsm-fai-v1-3-0
excerpt: >-
  35 to 60 words, 2 or 3 sentences.
status: current                 # draft | current | superseded
owner: caitlin
last-reviewed: 2026-12-20       # set only by a real review
superseded-by: qsm-fai-v1-4-0   # slug, path or URL containing /, or commit:<sha>; see Who needs it
---
```

Who needs it:
- **Knowledge documents** (`standard`, `concepts`, `practice`, `cases`, `decisions`) need all of it. `excerpt` and `last-reviewed` are required only when `status` is `current`.
- **Project documents** may have front matter. If they do, it is checked.
- **`superseded-by`** is required when `status` is `superseded`. It is another document's slug (which must exist), an external reference containing `/` (a path or URL, not checked), or `commit:<7-40 hex>` when no replacing document exists (the commit must exist in the repository). A dated record whose slug ends in `-yyyy-mm-dd` may omit it. Any other value containing `:` is an error.
- **Exempt** files never get front matter: README, AGENTS, CLAUDE, CHANGELOG, CONTRIBUTING, GOVERNANCE, LICENSE*, SECURITY, CITATION, and generated files.

`status` is the lifecycle: should a reader use this version? It is separate from a spec's editorial maturity line in its header ("Final Draft, Ready for Submission"), which says how finished the text is as a standard. Both stay, and the lint reads only `status`.

## Excerpts

35 to 60 words, in 2 or 3 sentences, in this order:
1. Name the domain.
2. Name the problem, or the system the document defines.
3. Say how: the method, or the principles it rests on.
4. Say why it matters: the outcome, or who uses it.

Superseded documents, stubs and project documents may skip the excerpt.

## Publishing workflow

Draft, then categorize, tag, slug, excerpt, review (sets `last-reviewed`), merge to main, release or distribute. The repository is the origin. Zenodo, GitHub Releases, stewardshipstandard.org and any social post are distribution, and they link back here.

## The check

`check-doc-frontmatter.mjs` validates every file that has front matter, plus every knowledge document changed on the current branch. Run it with `--all` to see the full backlog. It has no dependencies.

## Why this structure

- **Categories answer "what kind of thing is this?"** for a reader who is browsing. **Tags answer "what is it about?"** for search and for links across repos. Mixing the two makes both useless, which is why a category name can never be a tag.
- **Status, owner and last-reviewed answer "can I trust this?"** That was the question our documents failed: in late 2026, all fifteen spec headers said "Final Draft", including the superseded versions, and nothing recorded when a document was last checked.
- **Slugs live in front matter** so a document's address is stable while filenames keep legacy names and published citations.
- **Limits are loose where the corpus is small**, and tight only where the reason holds. Cases need enough tags to be found by domain, tool and method together.
- **No author or created fields.** Git already records provenance, and a second copy would drift.
- **Adapted from a public framework for personal publishing archives.** Its separation of categories, tags, slugs and excerpts was kept. Its personal-brand categories and fixed tag counts were not, because they did not fit a standard with specs, kits and records. Lifecycle status, ownership and review dates were added, because that framework had none.
