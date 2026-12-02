# TableView wrap + page scrolling: demo for adobe/react-spectrum#11039

Live demo of the fix in [PR #11039](https://github.com/adobe/react-spectrum/pull/11039) for
[issue #11035](https://github.com/adobe/react-spectrum/issues/11035), using the issue's own
reproduction on the published `@react-spectrum/s2@1.8.2`.

The page has a switch:

- **Fix off** (`?fix=off`): the published packages, unchanged. Scroll the page to the bottom:
  the table gets its own scrollbar and the last rows are missing. Scroll back up in small steps:
  the row at the bottom edge of the viewport goes blank.
- **Fix on** (default): the table grows to fit every row and scrolls with the page.

## How the fix is applied

There is no published build of the PR, so `scripts/apply-pr-11039.mjs` runs after install and
applies the PR's changes to `react-stately`'s published files in `node_modules`, behind a
flag that the switch controls. The changes are the same as in the PR:

- `ListLayout`: keep measured item sizes when only the scroll-axis size changed.
- `TableLayout`: column changes still invalidate everything.
- `Virtualizer`: re-read the layout's content size after computing the visible layout infos.
- `TableLayout`: when snapping the visible rect to row heights, keep its bottom edge, so a row that
  is only partly visible at the bottom of the viewport is still rendered while scrolling up.

## Run locally

```
npm install
npm run dev
```
