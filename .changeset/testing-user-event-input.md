---
"@zag-js/testing": patch
---

- In jsdom and happy-dom, `@zag-js/testing/vitest` drives clicks, hovers, keys and typing with
  `@testing-library/user-event` when it's installed, an optional peer dependency. Without it, models dispatch their own
  events as before.
- `input` takes `false` to use the dispatched events, or a function that loads an adapter. A loader that finds none
  falls back to the dispatched events.
