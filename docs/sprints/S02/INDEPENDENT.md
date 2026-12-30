# S02 independent comparison

Reviewed each saved desktop `screen.png` against the first related ID in `catalog/related.json` and read the cohort's interaction handlers. The keyboard observations describe source behavior. This review does not certify mobile reflow, assistive technology output or all catalog pairs.

| ID | Neighbor | Visible structure and keyboard interaction |
| --- | --- | --- |
| 001 | 040 | The shield and serif headline anchor a long page with program links. Escape returns focus to the mobile menu trigger. The fair starts with search and ranked statistics. |
| 002 | 022 | A searchable index opens a letter with reverse and zoom controls. The cinema uses a numbered carousel and comparison. |
| 003 | 088 | Conversation bubbles and a draft field replace the route ranking and bars. Sending returns focus to the input. Like 002, this uses a list and detail pane, but writing a reply and switching drafts changes the task. |
| 004 | 008 | The weekday grid disables the other workshop on the selected day. Deselecting restores that choice. |
| 005 | 007 | Previous and next buttons cycle one large illustrated exhibit and close its curator note. The portrait wall exposes all choices at once. |
| 006 | 078 | Numbered map buttons and a next-stop control navigate a campus illustration. Geography uses horizontal rankings and metrics. |
| 007 | 077 | Closest visual overlap. Three illustrated choices sit above a ruled text panel in both. Selecting a portrait closes the previous letter. The book club adds voting and discussion prompts. |
| 008 | 004 | The brass poster places a genre filter and additive set list beside a ticket. Hidden selections still contribute minutes. Both planners total choices, with different constraints and reading order. |
| 009 | 099 | Shelf filters and a three-book slip differ from the photo counter and dot matrix. The script restores focus after rebuilding the list and moves focus to genre on clear. |
| 010 | 038 | Pressed swatch buttons adjust the garment weave and a native select crops the illustration. The guide finder centers on audience search and counts. |
| 011 | 005 | A persistent side rail switches sections and moves focus to the new heading. Program filtering and disclosures support deeper navigation than the museum's linear object sequence. |
| 041 | 046 | Metric controls and a keyboard range inspect monthly points on a line chart, with tabular values available. River Watch uses spatial station selection and a high-water toggle. |

## Follow-up from the inspected revision

- 001 and 011 show a small missing-glyph box after the main program link in the captured environment. Both include U+2197 in translated strings. Use a decorative inline vector and recapture both locales.
- 008 names each gig action with a plus or minus sign and the act. Screen readers may suppress punctuation. Use localized add/remove verbs and verify the announced action before and after toggling.
- For stronger visual separation, consider a vertical timeline for 007. Its arched portraits and dark ground distinguish it from 077, though their three-choice layout remains similar.

## Maintainer follow-up

Replaced U+2197 with a horizontal arrow in both locales for 001 and 011. Added localized action verbs to the accessible names in 008. Changed the desktop portrait selector in 007 to a vertical index. Refreshed previews and repeated Chromium interaction, overflow and axe checks at 390, 768 and 1440 px plus offline export checks on these four designs. Manual glyph inspection in both locales and live screen reader verification remain open.
