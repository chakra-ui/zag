---
"@zag-js/tree-view": patch
---

- Leave Ctrl + A and Cmd + A to the browser unless `selectionMode` is `multiple`, and fix them not working with Caps
  Lock on.

- Fix disabled nodes being checked with their folder, focused by typeahead, and opened when they're links.

- Fix `Ctrl + A`, Shift ranges and `api.select()` selecting disabled nodes.

- Fix focus being lost when the focused node is removed or hidden in a collapsed branch.

- Fix a branch opening after it was collapsed while loading.

- Fix a node being focused or selected when a button inside it is clicked and removes itself or the node.
