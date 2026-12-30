# Source for the remaining 80 generated candidates

This directory is authoring source for the first collection only. Additional designs may use independent HTML, CSS and JS. The catalog builder and draft form have no dependency on the numeric ranges in create.py.

Each row in topics.txt contains an ID, two names and three bilingual topics. Navigation, actions and panels embed trusted JS fragments. Review changes as executable code. The generator combines these with desktop grids, mobile layouts, local illustrations, visual treatments and explicit overrides for particular subjects. The generator refuses to overwrite an existing design directory. IDs absent from topics.txt are maintained separately. Seventeen original modules have since received independent implementations.

Run `python3 scripts/collection/check.py` from the repository root for a non-destructive source comparison. It creates a fresh temporary collection, checks code and metadata byte for byte, and checks PNG dimensions. The preview path is expected to change from preview.svg to screen.png after capture. The check cannot verify visual freshness.

For revisions, work in a separate temporary output folder, compare the changes before copying them over, and confirm that no hand edits will be lost. Capture desktop revisions with `NODE_PATH=/tmp/atlasqa/node_modules node scripts/previews.cjs 004` after source review. Omit the ID only to refresh the whole gallery. Rebuild the catalog and rerun the browser checks. Never run the generator on material supplied by an untrusted party.
