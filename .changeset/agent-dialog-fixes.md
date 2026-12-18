---
"@zag-js/agent": patch
---

- Fix a closed dialog not being listed, so it couldn't be opened. It's now listed by its trigger, and pressing a closed
  dialog or drawer opens it first.
- Fix the text fields inside a dialog not being listed.
- Fix a press that names a marked button by a near match asking for approval twice.
- Fix an item in a list portaled outside an open modal, like a select's inside a dialog, being read as disabled.
