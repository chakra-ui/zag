---
"@zag-js/agent": patch
---

- A step that takes out a marked item now needs approval, like one that chooses it: replacing or clearing a selection
  with a `data-agent-confirm` item, or a single toggle group releasing a marked toggle.
- A range date picker lists `selectionMode: "range"`, and `setValue` with anything but two dates fails with
  `A range takes [start, end]` instead of leaving half a range.
- A component that was listed as empty, like a disabled button with no text, shows in a step's `added` lines once it
  gains a name, value or action.
