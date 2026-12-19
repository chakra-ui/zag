---
"@zag-js/agent": minor
---

- Add `error` to field entries and `run` results, read from `aria-errormessage` or visible descriptions while the field
  is `aria-invalid`, so an agent sees why a save was refused.

- Add `agent.inspect()`, which returns every component on the page as `{ entry, el }` for your own tooling. It isn't
  capped like `list` and doesn't count as the agent reading values.

- Fix closed dialogs not being listed. They're now listed by their trigger, and pressing a closed dialog or drawer opens
  it first.

- Fix the text fields inside a dialog not being listed.

- Fix a near-match press on a marked button asking for approval twice.

- Fix list items portaled outside an open modal, like a select inside a dialog, being read as disabled.
