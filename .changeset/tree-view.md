---
"@zag-js/tree-view": minor
---

- Speed up large trees: on 10k nodes, checked state drops from ~450ms to ~4ms per render, and rendering and keyboard
  navigation get 3–5x faster.

- Fix a finished or canceled rename refocusing the input.

- Add `reason` to `onSelectionChange`, `onExpandedChange` and `onCheckedChange` details, including expansion that
  finishes after `loadChildren`.

- Fix select-all only working with Cmd: Ctrl+A now works on Windows and Linux.

- Fix `*` adding leaf nodes to `expandedValue`. It now opens only the sibling branches.

- Fix `api.select([...])` selecting several nodes in single selection, and adding duplicates.

- Remove `aria-current` from selected nodes. `aria-selected` already marks them.
