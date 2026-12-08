---
"@zag-js/agent": minor
---

New package: lets an AI agent read and drive the Zag components on a page through three tools, `snapshot`, `query` and
`act`, instead of reading the accessibility tree and clicking.

- **One call per task.** `act` plans from the task's words: a step finds its component by label, row text or section,
  like `"Email > Deploy failures"`, even on another tab or in a closed section, and returns what changed and every
  value, so the agent needn't look again. `expect` checks a value before a save.
- **41 components**, from combobox, date picker and tags input to popover and drawer, plus plain fields and buttons.
  `defineAgentComponent` describes your own machines.
- **`query`** finds components and pages through long lists with `from`. `closed: true` reads every closed tab and
  section in one call.
- **Permissions.** `allow` decides each step and gets a `signal`; a step waits `timeout` (5 minutes) for an answer.
  `data-agent-confirm` needs a person, `data-agent-secret` is filled but never read back, and `data-agent-hidden` isn't
  listed. Disabled, read-only and inert components can't be changed.
- **Honest results.** A value the app refuses or cancels fails the step and stops the ones after it, a set to the
  current value says so, a move with nowhere to go fails, and arguments are checked before anything changes.
- **`registerTools`** gives the tools to the browser's own agent through WebMCP, with `debugging` and `exposedTo`.
