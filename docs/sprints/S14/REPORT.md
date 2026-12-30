# S14 · DesignScout AI

Local retrieval prototype. Curators supply dated notes in the format of research/example-notes.json. Examples are synthetic and do not describe inspected websites. The CLI checks HTTPS hosts against research/sources.json without fetching links. Never assume an allowed URL is safe to visit. Review notes as untrusted data. Do not add credentials, sensitive material or copied assets.

Run from the repository root.

```sh
python3 scripts/designscout.py research/example-notes.json --end 2025-05-30
python3 -m unittest discover -s tests -p test_designscout.py -v
```

The CLI indexes current candidates and accepted designs together to surface overlap even with unpublished concepts. TF-IDF cosine similarity compares curator text with bilingual descriptions and uniqueness notes. Higher values suggest more shared vocabulary. Zero means no lexical match. Sorting prioritizes categories furthest below target by inventory count, then lower similarity and stable ID. No acceptance counts change.

Four local tests passed for date windows, vector weighting and order stability, malformed notes and review gating. Text similarity cannot assess visual originality, cross-language equivalence, copyright or quality. The offline ranking step uses no network, generative model or scheduled job.

## Optional read-only observations

```sh
python3 scripts/designscout.py --observe nasa govuk > /tmp/observations.json
python3 scripts/designscout.py /tmp/observations.json
python3 -m unittest discover -s tests -p test_scout_public.py -v
```

Run only for approved public sources. The standard-library reader accepts two fixed HTTPS homepages listed in research/sources.json. It checks robots.txt before the page, conservatively skips unsupported directives and restrictions, rejects redirects, checks content types, limits response size to 1.5 MB and applies an eight-second socket timeout. No links, page scripts, images, credentials or API calls are involved. Only structural element counts survive parsing. Proposal ideas are local templates. Static HTML may differ from the rendered page. Inspect source terms and review proposals before reuse.

The command writes a JSON array to stdout and skip reasons to stderr. A partial or empty result returns exit code 1. Inspect successful notes before using the next command. Never treat skipped sources as inspected.

On 2026-12-30 the GOV.UK Design System robots request returned HTTP 404. The collector skipped its homepage. An initial NASA probe rejected permissive preview metadata, then an overly strict h1 check rejected the page. The parser now recognizes explicit permissive preview directives and requires h2 plus at least two other tracked tag types. The NASA rerun succeeded and fed the local ranking stage. See research/nasa-2026-12-30.json for the observed counts. No design or human decision was published.
