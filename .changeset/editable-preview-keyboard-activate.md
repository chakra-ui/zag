---
"@zag-js/editable": patch
---

Editable: start editing when Enter or Space is pressed on the preview

The preview is a tab stop in every `activationMode`, but only `"focus"` let the keyboard start editing. Pressing
`Enter` or `Space` on the focused preview now enters edit mode in all activation modes.
