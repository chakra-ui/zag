---
"@zag-js/vue": patch
"@zag-js/vanilla": patch
---

- Render string `children` as text instead of HTML. The editable preview no longer parses its value as markup, so a
  value like `<img src=x onerror=...>` shows as text, as it does in React and Solid.
