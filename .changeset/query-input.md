---
"@zag-js/query-input": patch
---

- Fix undo sometimes doing nothing after picking a suggestion with a controlled `value`.

- Fix the caret moving when a controlled `value` refuses an edit.

- Fix a form reset emptying the input in Solid and Svelte instead of restoring `defaultValue`.
