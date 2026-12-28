---
"@zag-js/highlight-word": patch
---

Fix `highlightWord` highlighting the wrong span with `ignoreCase` when lowercasing the text changes its length (for example `İ`).
