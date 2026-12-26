---
"@zag-js/codemod": minor
---

- Add Phoenix LiveView support to the v2 codemod. It rewrites `data-scope` and `data-part` pairs in `.ex`, `.exs` and
  `.heex` files to `data-x-y`, and reports pairs it can't match. It skips `deps` and `_build`.
