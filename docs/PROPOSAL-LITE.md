# Hemospot Lite - scoped presentation build

This is a deliberately smaller version of Hemospot for the course presentation. It shows the analysis module end to end: upload a photograph, hash it in the browser, run the real classifier, and read a verdict with confidence, measured features and provenance.

The full system lives in ../development. It is not changed by this build.

## Scope

Included:
- the real stain detector, 30-feature extractor, CatBoost classifier and deterministic explanation from D1
- one FastAPI endpoint, /analyze, with no database and no queue worker
- one React page: upload, preview, verdict, probability bars, feature list, printable report card
- browser-side SHA-256 and a generated case number, visible on the report card

Left out on purpose:
- Supabase, row-level security, roles, case lifecycle, custody, notifications, search
- the queue worker and its retry logic
- the full PDF generator and approval workflow

If the instructor asks about those, say this is the analysis slice of the capstone. The record and policy layer is documented in the full report and is not part of this demonstration.

## Ownership

Same five module owners as the proposal (BPA_PROJECT_PLAN.md, section 6) and the GitHub Projects board.

- Abdullah Mahmood, D1: engine/ . The detector, features, classifier and explanation are the engine I built.
- Md Galib Mahmud Aofi, D2: web/src/contract.ts . I defined the result contract, the case number and the input checks.
- Fatin Mahtab Nahin, D3: web/src/integrity.ts . I hash the file in the browser before it leaves the machine.
- Most. Mosaddika Mim, D4: web/src/ReportCard.tsx . I turn the result into a report card with provenance and a print view.
- Farhana Yesmin, D5: web/src/App.tsx and web/src/styles.css . I built the single upload-to-verdict screen.

## Run

Install once: Python 3 with pip install -r engine/requirements.txt, and Node with npm install in web/.

Then run powershell -File scripts/run-lite.ps1. It starts the engine on 8000, the page on 5173 and opens the browser.

## Likely questions

- Three classes only. That is the model scope. Below 0.60 the result says inconclusive.
- No login or roles. They belong to the full system, not this analysis slice.
- The report is a generated summary card. Print it to PDF from the browser.
- The engine needs a local Python process. It holds no database credential and sees image bytes only.