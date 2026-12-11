# @zag-js/agent

## 2.0.0-next.5

### Minor Changes

- [#3659](https://github.com/chakra-ui/zag/pull/3659)
  [`7bc5a10`](https://github.com/chakra-ui/zag/commit/7bc5a106dc3b8d0c33e067f1cf03ca89ad8d2ef0) Thanks
  [@isBatak](https://github.com/isBatak)! - - Add `@zag-js/agent`, which lets an AI model read and change the Zag
  components on a page through each machine's API.

  - Add `createTools` and `toolDefinitions` with four tools: `ui_run_steps`, `ui_list_components`, `ui_find_components`
    and `ui_get_user_changes`. `prefix` replaces `ui_`.

  - Add `registerTools` to expose the tools to the browser's own agent through WebMCP.

  - Add descriptions for 45 components, each its own entry like `@zag-js/agent/tabs`, and `defineAgentComponent` for
    your own machines.

  - Add `allow` to approve steps, and `data-agent-confirm`, `data-agent-secret` and `data-agent-hidden` to mark
    elements.

  - Add `trackChanges` and `subscribe` to hear what the user changed between the agent's turns.

  - Add `root` to keep an agent to one part of the page, and `destroy` to stop it.

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
