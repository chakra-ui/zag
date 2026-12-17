---
"@zag-js/agent": patch
---

- A closed dialog is listed by its trigger, so an agent can open it. Pressing a closed dialog or drawer opens it first,
  and a press with no button only opens it.
- The text fields inside a dialog are listed, so an agent can fill its form.
- A press that names a marked button by a near match asks for approval once, not twice.
- An item in a list portaled outside an open modal, like a select's inside a dialog, is no longer read as disabled.
