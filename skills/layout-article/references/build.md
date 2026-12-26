# Building a Folio edition

Run with Node.js 18.3+ in the draft workspace. Set `FOLIO` to the absolute path of `scripts/folio.cjs` next to this skill. The installer fetches locked dependencies once. For a manual copy without dependencies, run `npm ci --ignore-scripts --no-audit --no-fund` inside the skill's `scripts` directory first. Rendering runs locally.

```sh
node "$FOLIO" inspect draft.md
node "$FOLIO" build draft.md edition-01 --plan plan.json
```

The skill makes editorial decisions. The CLI shows blocks, applies a plan and verifies mechanical constraints. With no plan it lays out text and preserves existing pictures. It never calls an image service. Use UTF-8 Markdown or `.txt`. Keep a pasted manuscript free of the user's surrounding instructions. For plain text the first short, separated line may become a heading. Use `title` (exact line, or `false`) and `headings` (array of exact lines) for explicit plain-text structure. Run inspect with the same plan to confirm boundaries. Keep paragraph breaks and meaning. Use a separate Markdown layout copy for unusual markup or additions. Check the copy against the saved original. Raw HTML is escaped.

## Plan

All 14 [local templates](templates.md) accept the same placement and accessibility metadata. A standalone `draw` plan needs only `lang` and `figures`. The four manuscript-based diagrams and supplied images use `build`. Set a figure's `theme` or `accent` to override article defaults.

Save a small JSON object outside the output folder. Omit fields you don't need. For zero useful figures use `"figures":[]`. Keep editorial notes and confidential context outside this file. The figure register includes each purpose, anchor, source and result. Use `lang` of `en` or `zh-CN`, `style` of `essay`, `tutorial` or `story`, and a contrasting six-digit `accent`. Inspect defaults before overriding them. The example below assumes an illustration already made for a fictional story.

```json
{
  "style": "story",
  "lang": "en",
  "accent": "#006e63",
  "figures": [{
    "id": "boat",
    "after": "A window opened in the puddle.",
    "type": "image",
    "file": "boat.png",
    "purpose": "Why does the boat appear to dock at a window?",
    "alt": "A folded orange boat touches the reflection of a lit window in a puddle.",
    "caption": "The water brings the upstairs window down to the curb.",
    "source": "Original AI illustration of a fictional scene"
  }]
}
```

- Assign each figure a unique slug starting with a lowercase letter. Use an exact, unique passage or the inspected block ID for `after`. An image follows the entire block. Include one-line plain text for purpose, alt and caption. Refer to [figures.md](figures.md) for structured diagrams. Input images resolve relative to the plan. Credit supplied and public sources, with any relevant usage conditions. Never put private paths into credits.
- Author images already in Markdown stay at their own positions. Keep relative PNG, JPEG, WebP, GIF or self-contained static SVG files under the draft folder. Reserve `figures/` for generated assets. No parent paths, remote fetches or links outside that folder. Verify permissions and sensitive content before including any asset. Keep decorative images' alt empty. Review any missing local original. Restore it only from authorized materials. Keep credits as plain text.
- Use `--pdf "/path/to/Chrome"` for a local print export. Review every page. Check the document metadata and confirm there are no link annotations. For extra-long tables use a readable print layout or explicitly disclose print limitations.

## Check the result

A build returning 2 kept a usable edition with warnings. Inspect `figures.md` and `folio.json`, fix the plan or provide the missing image and build into another directory. Exit 1 signals a blocking input, write or PDF error. Deliver `reader.html` for single-file reading on a phone. The folder version `index.html` uses relative paths and `overrides.css`. The ZIP contains both, plus a portable `plan.json` for successful figures. Keep the working plan separately when resolving failures. Compare `source.md` or `source.txt` byte for byte with the input. Check rendered blocks and all plan placements against `folio.json`. Open each figure at 320 and 390 pixels as well as tablet and desktop. Verify extracted ZIP contents offline. Report unverified steps plainly.

With at least three second-level headings, the HTML and Markdown editions include a plain-text contents list unless the manuscript already supplies it. Preserve existing section numbers. Links become labels. References and footnotes keep their text without navigation. Check any sentence containing a bare URL after removal. A URL-only paragraph gets a reference to the original. Literal code and the original `source.*` file stay intact, so review the archive separately before sharing it.

For GitHub, keep `article.md` and all referenced images together. Inserted images use PNG where available. The HTML comments delimit generated additions. Check the actual GitHub rendering if authorized. Do not post without explicit permission.

## Revise

```sh
node "$FOLIO" build draft.md edition-02 --plan plan.json --previous edition-01 --style essay --accent "#14564b"
```

Keep the full plan. From an extracted bundle, point the build at its source file and `plan.json`. Change only the requested fields or figure. Block IDs derive from unchanged source blocks, with occurrence suffixes for duplicates. Recheck duplicate passages after an insertion. Retain IDs when moving or replacing a figure. Reuse the original input files. An unchanged drawing reuses its previous asset, including manual SVG edits. PNG is regenerated after an SVG change. Keep hand-written presentation adjustments in `overrides.css`. When changing a diagram's content or colors, reconcile any custom vector edits first. An existing output is never replaced.

If an author edited `article.md` or the HTML directly, the previous-edition check stops. Diff against a clean build, carry the edits into a separate working draft, plan and stylesheet, and preserve the edited edition. Remove only the generated spans when recovering a working draft. Compare every changed line. Use a fresh build without `--previous` only after reconciling these differences. Copy back any custom images explicitly and verify the new ZIP.
