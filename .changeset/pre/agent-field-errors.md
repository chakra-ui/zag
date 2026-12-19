---
"@zag-js/agent": minor
---

- Add `error` to a field's entry and to its value in a `run` result: the error the field shows while marked
  `aria-invalid`, from `aria-errormessage` or its shown descriptions, so an agent sees why a save was refused. A field's
  helper text isn't read as the error.
