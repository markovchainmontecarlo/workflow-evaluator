---
name: executive-report
description: Write and render a standalone executive PDF, evidence companion, structured data and ZIP for an evaluation in this repository. Use to draft report content.json and sources.json, render with tools/report/build.py, or adapt the report style.
---

# Executive report

A report explains an evaluation to a reader who has not seen the experiment. It leads with the conclusion, shows the principal comparison, explains the method, and lets another reader inspect every material claim.

The renderer separates three things: **narrative** (explicit text in `report/content.json`), **calculation** (`tools/metrics/calculate.py` over evidence records) and **layout** (`tools/report/layout.py`). Narrative never types a measured number; it references calculated values.

## Route the task

| Task | Read |
| --- | --- |
| Write the narrative and choose what to show | [references/writing.md](references/writing.md) |
| Page design, tables and typography | [references/visual-style.md](references/visual-style.md) |
| Sources, companion, data, ZIP and rebuild | [references/delivery.md](references/delivery.md) |

## Procedure

1. Read the experiment's records, evidence and any agreed report requirements in full. Resolve contradictions against original observations.
2. Write `report/sources.json`: one entry per cited file with a descriptive title, type, date, path, optional line range and what it supports.
3. Write `report/content.json`: cover text, ordered sections, tables defined by calculated keys, and narrative with `[[cite:<id>]]` and `[[metric:<attempt>.<key>]]` references. Start from [templates/report/content.json](../../../templates/report/content.json).
4. Render: `.venv/bin/python tools/report/build.py <evidence-dir>`. Outputs go to `<evidence-dir>/report/dist/`.
5. Read the PDF and companion as a reader would, and correct the content.

## Install

Use in place, or copy or symlink this directory into your agent's skills directory alongside `workflow-evaluation`. Requires Python 3.11+ and `requirements.txt` (ReportLab; its bundled Vera fonts are used, so no system font is needed).
