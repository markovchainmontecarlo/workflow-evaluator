# Evidence companion, data and delivery

`tools/report/build.py <evidence-dir>` writes everything to `<evidence-dir>/report/dist/`:

| Output | Content |
| --- | --- |
| `<fileName>.pdf` | The standalone report (deterministic for identical inputs) |
| `evidence-companion.md` | One entry per citation number: title, type, date, what it supports, relative file link, SHA-256 of the published copy and an excerpt; then every missing value with its reason, and every dated correction |
| `data/metrics.json`, `data/metrics.csv` | Calculated rows with missing values and reasons preserved; CSV uses display strings |
| `data/sources.json` | The numbered citation list with hashes |
| `<fileName>.zip` | One top-level folder with a README, the evidence directory (records, evidence, report inputs and outputs), `tools/`, `templates/report/`, `docs/`, `requirements.txt` and `LICENSE`, at fixed timestamps |

## Before publishing

- Every cited file is inside the evidence directory, so the ZIP rebuilds without the author's machine.
- Sanitized copies use placeholders listed in `OMISSIONS.md`; the companion states that hashes cover published copies.
- Search the tree and the ZIP for personal filesystem paths, credentials and sensitive private content; remove or sanitize those findings before committing. Preserve public source attribution and repository URLs.
- Commit the generated `report/dist/` with its inputs so the published report matches its source.

## Rebuild

Extract the ZIP, enter its top-level folder, create a virtual environment, install `requirements.txt` and run the build command printed in its README.
