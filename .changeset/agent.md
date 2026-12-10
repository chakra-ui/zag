---
"@zag-js/agent": minor
---

- Add `@zag-js/agent`, which lets an AI model read and change the Zag components on a page through each machine's API.

- Add `createTools` and `toolDefinitions` with four tools: `ui_run_steps`, `ui_list_components`, `ui_find_components`
  and `ui_get_user_changes`. `prefix` replaces `ui_`.

- Add `registerTools` to expose the tools to the browser's own agent through WebMCP.

- Add descriptions for 45 components, each its own entry like `@zag-js/agent/tabs`, and `defineAgentComponent` for your
  own machines.

- Add `allow` to approve steps, and `data-agent-confirm`, `data-agent-secret` and `data-agent-hidden` to mark elements.

- Add `trackChanges` and `subscribe` to hear what the user changed between the agent's turns.

- Add `root` to keep an agent to one part of the page, and `destroy` to stop it.
