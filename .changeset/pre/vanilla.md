---
"@zag-js/vanilla": patch
---

- Fix a string `children` prop being rendered as HTML instead of text, which let user content run scripts.

- Fix `mergeProps` dropping the machine's handler when yours is written in camelCase, like `onClick`.
