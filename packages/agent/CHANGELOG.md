# @zag-js/agent

## 2.0.0-next.8

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`c27c322`](https://github.com/chakra-ui/zag/commit/c27c322bf3dfc14766f1a9715d9d7587abdf5506) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `error` to a field's entry and to its value in a
  `run` result: the error the field shows while marked `aria-invalid`, from `aria-errormessage` or its shown
  descriptions, so an agent sees why a save was refused. A field's helper text isn't read as the error.

- [#3821](https://github.com/chakra-ui/zag/pull/3821)
  [`ea1a1c6`](https://github.com/chakra-ui/zag/commit/ea1a1c63505b152fd9c1543ad5cf57e989184479) Thanks
  [@isBatak](https://github.com/isBatak)! - Add `agent.inspect()`, which returns every component on the page as
  `{ entry, el }`: its entry and the element it was found by, for an app's own tooling, like an overlay that outlines
  each one. It isn't capped like `list`, and it doesn't count as the agent reading the values, so a step on a value the
  user changed since the agent's last read still fails once.

### Patch Changes

- [#3820](https://github.com/chakra-ui/zag/pull/3820)
  [`408d7d0`](https://github.com/chakra-ui/zag/commit/408d7d06920a910215ddee2760ccdeb40de637b4) Thanks
  [@isBatak](https://github.com/isBatak)! - - Fix a closed dialog not being listed, so it couldn't be opened. It's now
  listed by its trigger, and pressing a closed dialog or drawer opens it first.
  - Fix the text fields inside a dialog not being listed.
  - Fix a press that names a marked button by a near match asking for approval twice.
  - Fix an item in a list portaled outside an open modal, like a select's inside a dialog, being read as disabled.
- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`3b84aee`](https://github.com/chakra-ui/zag/commit/3b84aeec88294a278811c00c90d51d5d4b10ebf1)]:
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- [#3787](https://github.com/chakra-ui/zag/pull/3787)
  [`fea102c`](https://github.com/chakra-ui/zag/commit/fea102c7308c7684485f20b90df612774852814e) Thanks
  [@isBatak](https://github.com/isBatak)! - - A step that takes out a marked item now needs approval, like one that
  chooses it: replacing or clearing a selection with a `data-agent-confirm` item, or a single toggle group releasing a
  marked toggle.
  - A range date picker lists `selectionMode: "range"`, and `setValue` with anything but two dates fails with
    `A range takes [start, end]` instead of leaving half a range.
  - A component that was listed as empty, like a disabled button with no text, shows in a step's `added` lines once it
    gains a name, value or action.
- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6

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
