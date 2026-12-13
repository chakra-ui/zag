---
"@zag-js/testing": patch
---

- `installDomShims` adds an in-memory `navigator.clipboard` when the environment has none, so `ClipboardModel` can see a
  copy succeed in jsdom.
