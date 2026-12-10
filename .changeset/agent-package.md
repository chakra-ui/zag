---
"@zag-js/agent": minor
---

New package: gives an AI agent the Zag components on a page as tools. It reads each component's state and changes it
through the machine's own API, instead of reading the accessibility tree and clicking.

- **Four WebMCP tools.** `createTools(agent)` returns `ui_run_steps`, `ui_list_components`, `ui_find_components` and
  `ui_get_user_changes`, each with `execute(input, { signal })`, for `document.modelContext` or a model SDK's tool loop.
  `toolDefinitions` declares them on a server. `prefix` replaces `ui_` to register a second set on the same page.
- **One call per task.** `ui_run_steps` plans from the task's words: a step finds its component by label, row text or
  section, like `"Email > Deploy failures"`, even on another tab or in a closed section, and returns what changed and
  every value, so the agent needn't look again. `expect` checks a value before a save.
- **45 components**, from combobox, date picker and tags input to popover and drawer, plus plain fields and buttons,
  which include the buttons and text fields of machines with no description. Each has its own entry, like
  `@zag-js/agent/tabs`, and imports only its machine, an optional peer dependency. `@zag-js/agent/all` has every one.
  `defineAgentComponent` describes your own machines.
- **`find`** finds components and pages through long lists with `itemsOf` and `offset`. `includeClosed` reads every
  closed tab and section in one call.
- **Approvals.** `allow` decides each step and gets a `signal`; a step waits `timeout` (5 minutes) for an answer.
  `data-agent-confirm` needs approval, `data-agent-secret` is filled but never read back, and `data-agent-hidden` isn't
  listed. Disabled, read-only and inert components can't be changed.
- **Honest results.** A value the app refuses or cancels fails the step and stops the ones after it, a set to the
  current value says so, a move with nowhere to go fails, and values are checked before anything changes.
- **`registerTools`** registers the tools with the browser's own agent through WebMCP, with `debugging` and `exposedTo`.
- **`trackChanges`** collects what the user or the app changed between the agent's turns, one entry per component and
  key. `subscribe` hears each change as it happens, the agent's own included. A drag reports once, and secret values
  stay redacted.
- **No stale overwrites.** A step on a value the user changed since the agent last read it fails once, with the new
  value, so the agent can check it's still wanted.
