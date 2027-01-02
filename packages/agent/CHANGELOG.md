# @zag-js/agent

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`2287eee`](https://github.com/chakra-ui/zag/commit/2287eeeb47491aef6167b48389fe0dcafcff312a) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Remove `cascadeSelectAgent`, since
  `@zag-js/cascade-select` is removed.
- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `error` to field entries and `run` results, read
  from `aria-errormessage` or visible descriptions while the field is `aria-invalid`, so an agent sees why a save was
  refused.

  - Add `agent.inspect()`, which returns every component on the page as `{ entry, el }` for your own tooling. It isn't
    capped like `list` and doesn't count as the agent reading values.

  - Fix closed dialogs not being listed. They're now listed by their trigger, and pressing a closed dialog or drawer
    opens it first.

  - Fix the text fields inside a dialog not being listed.

  - Fix a near-match press on a marked button asking for approval twice.

  - Fix list items portaled outside an open modal, like a select inside a dialog, being read as disabled.

### Patch Changes

- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715)]:
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8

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
