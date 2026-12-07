---
"@zag-js/react": patch
"@zag-js/svelte": patch
"@zag-js/vanilla": patch
---

- Fix events sent before the machine starts being dropped. They now run once it starts, so an input focused on mount
  (React `autoFocus`, a Svelte action or attachment, a vanilla first render) enters its focused state and handles
  typing.
