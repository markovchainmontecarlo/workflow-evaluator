# Overview

The Workflow Evaluator compares complete software-delivery workflows on the same assignment and explains the result. It has two parts: a small reusable core and experiments that supply everything assignment-specific.

## Purpose and boundaries

A comparison answers: given the same starting application, written brief, model and delivery request, what did each workflow deliver, how correct was it under an independent scorer, how long did it take, what did it consume, and what failed, recovered or needed help? The evaluator makes those answers reproducible from retained records.

It does not run contestants, schedule work, enforce policy or recover failed runs. Each workflow's native system owns launch, status, cancellation and cleanup; the experiment's setup instructions name those native commands. The evaluator reads what those systems leave behind.

## Reusable core

| Owner | Responsibility | Knows nothing about |
| --- | --- | --- |
| [Evidence contract](evidence.md) | JSON record kinds: experiment, candidate, attempt, rates; explicit missing values; provenance and corrections | Any workflow or assignment |
| `tools/evidence/` | Collect provider session usage into a ledger; compute peak interval overlap by role | Which roles a workflow has; which directories belong to an attempt (callers pass them) |
| `tools/metrics/calculate.py` | Load records, compute each [measurement](measurements.md) deterministically, write `metrics.json` and `metrics.csv` | Labels, narrative, layout |
| `tools/report/` | Render explicit narrative content and calculated tables into a standalone PDF, evidence companion, structured data, build source and ZIP | How the numbers were obtained |

The core reads only the record contract. Adding a workflow or assignment adds records and content; it does not change core code.

## Experiment-owned material

Each `experiments/<name>/` directory owns:

- **Brief** – the exact contestant assignment and a record of every change from any earlier version.
- **Starting application** – the seed repository, pinned revision, license and any seed edits applied to a fresh clone.
- **Scoring** – the independent acceptance harness and its audit of assertions beyond the brief's literal wording. Scoring material never enters contestant context.
- **Candidates** – one record per compared configuration, with source identity (stock, modified copy, custom pack) separate from execution settings.
- **Setup** – how to install each workflow from its maintained owner and how to prepare, launch, inspect, cancel and clean up one attempt with native commands.
- **Coordination** – the operator's own Goal and Handoff when a coordinating agent prepares, dispatches, collects and scores.
- **History** – dated campaigns with their own identities, imported records, sanitized evidence, declared omissions and report content.

The Room Booking experiment holds both a dated historical campaign (on a private seed) and a new setup derived from the public Application Foundation. They have different seed, brief and scorer identities; historical results never describe the new setup.

## Flow of one evaluation

1. Freeze the brief, seed revision, scorer and candidate definitions; record their identities in `experiment.json`.
2. For each candidate, prepare a fresh repository and isolated services, then launch through the native system.
3. Read native terminal records, delivery state and provider sessions; write attempt records with provenance.
4. Score the exact delivered head (or an explicitly identified committed local candidate) with the frozen harness; record command exits, test counts and acceptance separately.
5. Calculate measurements, write narrative content, render and package the report.

## Adding an experiment

Copy [templates/experiment](../templates/experiment/README.md) to `experiments/<name>/` and fill in the brief, seed, scoring, candidates and setup. Reuse the core tools unchanged; the [workflow-evaluation skill](../.agents/skills/workflow-evaluation/references/extending.md) walks through it.
