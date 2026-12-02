// Applies the changes from https://github.com/adobe/react-spectrum/pull/11039 to the published
// react-stately build in node_modules, behind a flag so the page can show before and after.
import {readFileSync, writeFileSync} from 'node:fs';

const dir = new URL('../node_modules/react-stately/dist/private/', import.meta.url);
const FIX = 'globalThis.__RSP_PR_11039__ !== false';
const MARKER = '/* PR 11039 */';

function patch(file, replacements) {
  let url = new URL(file, dir);
  let code = readFileSync(url, 'utf8');
  if (code.includes(MARKER)) {
    return;
  }
  for (let [from, to] of replacements) {
    if (code.split(from).length !== 2) {
      throw new Error(`Could not apply PR 11039 to ${file}: expected exactly one match for\n${from}`);
    }
    code = code.replace(from, () => to);
  }
  writeFileSync(url, MARKER + '\n' + code);
  console.log('Applied PR 11039 to', file);
}

// ListLayout: keep measured item sizes when only the scroll axis size changed.
patch('layout/ListLayout.mjs', [
  [
    'return invalidationContext.sizeChanged || this.rowSize !==',
    `let {widthChanged, heightChanged} = invalidationContext;
        let isHorizontal = (options?.orientation ?? this.orientation) === 'horizontal';
        let onlyScrollAxisSizeChanged = ${FIX} && (isHorizontal ? widthChanged && !heightChanged : heightChanged && !widthChanged);
        return invalidationContext.sizeChanged && !onlyScrollAxisSizeChanged || this.rowSize !==`
  ]
]);

// TableLayout: column changes still invalidate everything, and the visible rect keeps its bottom edge.
patch('layout/TableLayout.mjs', [
  [
    `this.columnWidths = invalidationContext.layoutOptions.columnWidths;
                invalidationContext.sizeChanged = true;`,
    `this.columnWidths = invalidationContext.layoutOptions.columnWidths;
                invalidationContext.sizeChanged = true;
                invalidationContext.widthChanged = true;`
  ],
  [
    `rect.y = Math.floor(rect.y / rowHeight) * rowHeight;
            rect.height = Math.ceil(rect.height / rowHeight) * rowHeight;`,
    `let maxY = rect.maxY;
            rect.y = Math.floor(rect.y / rowHeight) * rowHeight;
            // Snapping y down must not pull the bottom edge above the requested rect.
            rect.height = Math.ceil((${FIX} ? maxY - rect.y : rect.height) / rowHeight) * rowHeight;`
  ],
  [
    `} else if (invalidationContext.sizeChanged || this.columnsChanged(newCollection, this.lastCollection)) {`,
    `} else if (invalidationContext.sizeChanged || this.columnsChanged(newCollection, this.lastCollection)) {
            if (this.columnsChanged(newCollection, this.lastCollection)) invalidationContext.widthChanged = true;`
  ]
]);

// Virtualizer: re-read the layout's content size after computing the visible layout infos.
patch('virtualizer/Virtualizer.mjs', [
  [
    `updateSubviews() {
        let visibleLayoutInfos = this.getVisibleLayoutInfos();`,
    `updateSubviews() {
        let visibleLayoutInfos = this.getVisibleLayoutInfos();
        if (${FIX}) {
            let contentSize = this.layout.getContentSize();
            if (!contentSize.equals(this.contentSize)) this.contentSize = contentSize.copy();
        }`
  ]
]);
