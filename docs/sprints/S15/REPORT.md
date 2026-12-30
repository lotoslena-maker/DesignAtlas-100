# S15 · Manual fortnightly design review

1. Choose the inclusive end date. Review public reference material manually and record original observations in a new notes JSON file, preserving source page URLs and observation dates. Use unique, immutable IDs. Archive the input with the catalog revision and report. The scan includes the specified day and the preceding 13 days. Use next_end for the next run.
2. Independently inspect each proposal and its nearest match. Check provenance, rights, accessibility, safety and at least five design differences. Record reviewer, reason and one action per ID. Hold uncertain proposals. Re-review if any input changes.
3. Generate prototype briefs with the same notes and revision. A reviewer name is a record, not authentication. Only prototype decisions produce briefs. Follow CONTRIBUTING.md for candidate creation. Acceptance still requires independent evidence and owner review.

Example with synthetic decisions for testing only, from the repository root.

```sh
python3 scripts/designscout.py research/example-notes.json --end 2025-05-30 > /tmp/scout-report.json
python3 scripts/designscout.py research/example-notes.json --end 2025-05-30 --decisions research/example-decisions.json
```

Unit checks reject incomplete reviews and unsupported acceptance actions. The CLI outputs JSON only. There is no scheduled task, automated publishing or owner approval in this example. A real fortnightly cycle remains unverified.

## Retaining the observation under review

Use the worksheet switch to preserve the original observation alongside each decision. For the NASA sample, the next review window ends 2027-01-13 according to the date recorded by the collection environment.

```sh
python3 scripts/designscout.py research/nasa-2026-12-30.json --end 2026-12-30 --worksheet > /tmp/decisions.json
```

Fill reviewer, reason and action in the local copy after independent inspection. Do not edit observation fields. The CLI rejects a proposal whose text, pattern, date, source or category changed after the worksheet was prepared. This detects stale records. It cannot prevent a reviewer from forging their identity or changing both files. No real vote has been recorded.
