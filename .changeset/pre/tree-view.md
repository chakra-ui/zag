---
"@zag-js/tree-view": patch
---

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix `Shift` click selecting every node after the target when it is also the anchor.

- Fix `Shift` selection when the anchor is hidden inside a collapsed branch. The range now starts at that branch.
