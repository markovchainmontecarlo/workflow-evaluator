"""Render an experiment's executive report and package it.

Reads the evidence directory's records through tools/metrics/calculate.py, the explicit
narrative in report/content.json and the citation list in report/sources.json, then writes
to report/dist/ (or --out):

  <name>.pdf               standalone executive report
  evidence-companion.md    every cited source with its relative path, SHA-256 and excerpt
  data/metrics.json, data/metrics.csv, data/sources.json
  <name>.zip               report, companion, data, records, evidence and build source

Narrative text uses [[cite:<source-id>]] for citations and [[metric:<attempt>.<path>]] for
numbers taken from the calculated rows. No number is typed into narrative by this tool.

usage: build.py EVIDENCE_DIR [--out DIR]
"""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import sys
import zipfile
from pathlib import Path
from urllib.parse import quote

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "tools" / "metrics"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import calculate  # noqa: E402
from layout import Report  # noqa: E402

DASH = calculate.DASH
CITE = re.compile(r"\[\[cite:([\w.-]+)\]\]")
METRIC = re.compile(r"\[\[metric:([\w-]+)\.([\w.]+)\]\]")
ZIP_TIME = (2026, 1, 1, 0, 0, 0)


def resolve(record, path):
    value = record
    for part in path.split("."):
        if isinstance(value, dict) and part in value:
            value = value[part]
        else:
            return None
    return value


def cell(value):
    if value is None or calculate.is_missing(value) or value == "":
        return DASH
    if isinstance(value, bool):
        return "Yes" if value else "No"
    if isinstance(value, dict):
        return "; ".join(f"{k}: {v}" for k, v in value.items())
    if isinstance(value, list):
        return "; ".join(cell(v) for v in value) or DASH
    return str(value)


def escape(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class Citations:
    """Numbers sources in order of first citation."""

    def __init__(self, sources):
        self.sources = sources
        self.order = []

    def __call__(self, match):
        sid = match.group(1)
        if sid not in self.sources:
            raise SystemExit(f"unknown citation: {sid}")
        if sid not in self.order:
            self.order.append(sid)
        n = self.order.index(sid) + 1
        return f'<a href="#src-{sid}" color="#0B7A70">[{n}]</a>'


def render_text(text, rows, cite):
    def metric(match):
        row = rows.get(match.group(1))
        if row is None:
            raise SystemExit(f"unknown attempt in metric reference: {match.group(1)}")
        return escape(cell(resolve(row, match.group(2))))
    return CITE.sub(cite, METRIC.sub(metric, text))


def table_rows(spec, rows, cite):
    selected = [rows[a] for a in spec["attempts"]] if "attempts" in spec else list(rows.values())
    header = [c["label"] for c in spec["columns"]]
    body = [[render_text(escape(cell(resolve(r, c["key"]))), rows, cite) for c in spec["columns"]] for r in selected]
    return header, body, [c.get("width", 1) for c in spec["columns"]]


def excerpt(path, lines):
    text = path.read_text(encoding="utf-8", errors="replace").splitlines()
    if lines:
        start, _, end = lines.partition("-")
        text = text[int(start) - 1:int(end or start)]
    else:
        text = text[:12]
    return "\n".join(text)


def companion(root, content, sources, order, result, output_dir):
    out = [f"# Evidence companion: {content['title']}", "",
           "Each entry corresponds to a numbered citation in the report. File links resolve from this companion;",
           "displayed paths are relative to the experiment directory. SHA-256 values hash the published",
           "(sanitized) copy. See the experiment’s `OMISSIONS.md` for unpublished material.", ""]
    hashes = {}
    for n, sid in enumerate(order, 1):
        src = sources[sid]
        path = root / src["path"]
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        hashes[sid] = digest
        out += [f"## [{n}] {src['title']}", "",
                f"- Type: {src['type']}", f"- Date: {src.get('date', DASH)}",
                f"- Supports: {src['supports']}", f"- File: [`{src['path']}`]({quote(Path(os.path.relpath(path, output_dir)).as_posix())})"
                + (f", lines {src['lines']}" if src.get("lines") else ""),
                f"- SHA-256: `{digest}`", "", "```text", excerpt(path, src.get("lines")), "```", ""]
    out += ["## Missing values", "", "| Attempt | Field | Kind | Reason |", "| --- | --- | --- | --- |"]
    for row in result["attempts"]:
        for key in ("acceptance", "tests", "elapsedSeconds", "peakImplementationWorkers", "peakAllRoles", "cost", "sessions"):
            value = row.get(key)
            if calculate.is_missing(value):
                out.append(f"| {row['label']} | {key} | {value['missing']} | {value['reason']} |")
    out += ["", "## Corrections", ""]
    corrections = [(row["label"], c) for row in result["attempts"] for c in row["corrections"]]
    for label, c in corrections:
        out.append(f"- {label}, `{c['field']}`, {c['date']}: {cell(c['value'])}. Previously: {cell(c['previous'])}. Source: {c['source']}.")
    if not corrections:
        out.append("None.")
    return "\n".join(out) + "\n", hashes


def render(root, out):
    root = Path(root).resolve()
    content = json.loads((root / "report" / "content.json").read_text(encoding="utf-8"))
    sources = json.loads((root / "report" / "sources.json").read_text(encoding="utf-8"))
    result = calculate.calculate(root)
    candidates = calculate.load_experiment(root)["candidates"]
    # Table and narrative keys can reach the candidate record as candidateRecord.<field>.
    rows = {r["attempt"]: {**r, "candidateRecord": candidates[r["candidate"]]} for r in result["attempts"]}
    cite = Citations(sources)

    name = content["fileName"]
    out.mkdir(parents=True, exist_ok=True)
    pdf = out / f"{name}.pdf"
    report = Report(str(pdf), title=content["title"], subject=content.get("subtitle", ""),
                    author=content.get("author", ""), footer=content["footer"],
                    cover={"title": content["title"], "subtitle": content.get("subtitle"),
                           "kicker": content.get("kicker", ""), "meta": content.get("coverMeta", [])})
    for section in content["sections"]:
        report.section(section["name"], render_text(section.get("title", ""), rows, cite) or None,
                       render_text(section.get("lede", ""), rows, cite) or None, section.get("newPage", True))
        for block in section.get("blocks", []):
            kind = block["type"]
            if kind == "heading":
                report.heading(render_text(block["text"], rows, cite))
            elif kind == "subheading":
                report.subheading(render_text(block["text"], rows, cite))
            elif kind == "paragraph":
                report.paragraph(render_text(block["text"], rows, cite), block.get("style", "body"))
            elif kind == "bullets":
                report.bullets([render_text(i, rows, cite) for i in block["items"]])
            elif kind in ("hypothesis", "measured"):
                report.callout(block["label"], render_text(block["text"], rows, cite), kind)
            elif kind == "table":
                spec = content["tables"][block["table"]]
                header, body, widths = table_rows(spec, rows, cite)
                report.table(header, body, widths, spec.get("title"), render_text(spec.get("note", ""), rows, cite) or None)
            elif kind == "static-table":
                report.table(block["columns"], [[render_text(c, rows, cite) for c in r] for r in block["rows"]],
                             block["widths"], block.get("title"), render_text(block.get("note", ""), rows, cite) or None)
            else:
                raise SystemExit(f"unknown block type: {kind}")
    report.section("Sources", "Sources", content.get("sourcesLede"))
    for n, sid in enumerate(cite.order, 1):
        src = sources[sid]
        report.source_entry(f"src-{sid}", f"<b>[{n}] {escape(src['title'])}.</b> {escape(src['supports'])} "
                                          f"<font color='#5B6873'>Evidence companion entry {n}; {escape(src['type'])}, {escape(src.get('date', ''))}.</font>")
    report.write()

    text, hashes = companion(root, content, sources, cite.order, result, out)
    (out / "evidence-companion.md").write_text(text, encoding="utf-8")
    calculate.write(result, out / "data")
    (out / "data" / "sources.json").write_text(json.dumps(
        [{"number": n, "id": sid, **sources[sid], "sha256": hashes[sid]} for n, sid in enumerate(cite.order, 1)],
        indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    archive_text, _ = companion(root, content, sources, cite.order, result, root / "report" / "dist")
    package(root, out, name, archive_text)
    return pdf


def package(root, out, name, archive_companion):
    """Deterministic ZIP: records, evidence, report inputs and outputs, and the build source."""
    rel_root = root.relative_to(REPO) if root.is_relative_to(REPO) else Path(root.name)
    files = {}
    outputs = [out / f"{name}.pdf", out / "evidence-companion.md", *sorted((out / "data").glob("*"))]
    for path in sorted(root.rglob("*")):
        if (path.is_file() and not path.name.endswith(".zip") and "__pycache__" not in path.parts
                and not path.is_relative_to(root / "report" / "dist")
                and path not in outputs
                and not (out != root and out.is_relative_to(root) and path.is_relative_to(out))):
            files[rel_root / path.relative_to(root)] = path
    for owner in ("tools/metrics", "tools/report", "tools/evidence", "templates/report", "docs"):
        for path in sorted((REPO / owner).rglob("*")):
            if path.is_file() and "__pycache__" not in path.parts:
                files[path.relative_to(REPO)] = path
    for path in [REPO / "requirements.txt", REPO / "LICENSE"]:
        files[path.relative_to(REPO)] = path
    dist = rel_root / "report" / "dist"
    for path in outputs:
        if path.is_file():
            files[dist / path.relative_to(out)] = path
    top = f"{name}"
    readme = (f"# {name}\n\nExecutive report, evidence companion, structured data and build source.\n\n"
              f"- Report: `{rel_root}/report/dist/{name}.pdf`\n"
              f"- Evidence companion: `{rel_root}/report/dist/evidence-companion.md`\n"
              f"- Data: `{rel_root}/report/dist/data/`\n\n"
              "Rebuild from this directory (Python 3.11+; fonts ship inside ReportLab):\n\n"
              "```sh\npython3 -m venv .venv && .venv/bin/pip install -r requirements.txt\n"
              f".venv/bin/python tools/report/build.py {rel_root}\n```\n")
    zip_path = out / f"{name}.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        def add(arcname, data):
            info = zipfile.ZipInfo(f"{top}/{arcname}", ZIP_TIME)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            zf.writestr(info, data)
        add("README.md", readme.encode())
        for archive_path, path in sorted(files.items()):
            data = archive_companion.encode("utf-8") if archive_path == dist / "evidence-companion.md" else path.read_bytes()
            add(archive_path.as_posix(), data)
    return zip_path


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("evidence_dir")
    parser.add_argument("--out", help="output directory (default EVIDENCE_DIR/report/dist)")
    args = parser.parse_args(argv)
    out = Path(args.out) if args.out else Path(args.evidence_dir) / "report" / "dist"
    print(render(args.evidence_dir, out.resolve()))


if __name__ == "__main__":
    main()
