# S14 · DesignScout AI

Local retrieval prototype. Curators supply dated notes in the format of research/example-notes.json. Examples are synthetic and do not describe inspected websites. The CLI checks HTTPS hosts against research/sources.json without fetching links. Never assume an allowed URL is safe to visit. Review notes as untrusted data. Do not add credentials, sensitive material or copied assets.

Run from the repository root.

```sh
python3 scripts/designscout.py research/example-notes.json --end 2025-05-30
python3 -m unittest discover -s tests -p test_designscout.py -v
```

The CLI indexes current candidates and accepted designs together to surface overlap even with unpublished concepts. TF-IDF cosine similarity compares curator text with bilingual descriptions and uniqueness notes. Higher values suggest more shared vocabulary. Zero means no lexical match. Sorting prioritizes categories furthest below target by inventory count, then lower similarity and stable ID. No acceptance counts change.

Four local tests passed for date windows, vector weighting and order stability, malformed notes and review gating. Text similarity cannot assess visual originality, cross-language equivalence, copyright or quality. No automated crawling, generative model, external service, scheduled job or verified live research is included.
