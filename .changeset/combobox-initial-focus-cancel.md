---
"@zag-js/combobox": patch
---

- Cancel a pending initial focus when the list closes or focus moves away from the input, so a late frame does not pull focus back to the input.
