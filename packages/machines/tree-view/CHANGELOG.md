# @zag-js/tree-view

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`e40b871`](https://github.com/chakra-ui/zag/commit/e40b8711fd831be740c291b2895e3adebbd1b6e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scrolling and keyboard navigation breaking
  when merged props replace an element's `id`.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Leave Ctrl + A and Cmd + A to the browser unless
  `selectionMode` is `multiple`, and fix them not working with Caps Lock on.

  - Fix disabled nodes being checked with their folder, focused by typeahead, and opened when they're links.

  - Fix `Ctrl + A`, Shift ranges and `api.select()` selecting disabled nodes.

  - Fix focus being lost when the focused node is removed or hidden in a collapsed branch.

  - Fix a branch opening after it was collapsed while loading.

  - Fix a node being focused or selected when a button inside it is clicked and removes itself or the node.

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/collection@2.0.0-next.10
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- [#3892](https://github.com/chakra-ui/zag/pull/3892)
  [`c0a20d5`](https://github.com/chakra-ui/zag/commit/c0a20d5b7e140cc364f673b83d5c3428d4e41458) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix Space not selecting an item found by typeahead
  after the search ends.

  - Fix Space selecting an item in the middle of a typeahead search.

  - Fix Space scrolling the page during a typeahead search.

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/collection@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`3d8759e`](https://github.com/chakra-ui/zag/commit/3d8759e3db2a80ff467c1b493464857936d65ea3) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a late focus frame stealing focus from the field
  the user moved to.

  - Fix `Shift` click selecting every node after the target when it is also the anchor.

  - Fix `Shift` selection when the anchor is hidden inside a collapsed branch. The range now starts at that branch.

- Updated dependencies [[`bf78741`](https://github.com/chakra-ui/zag/commit/bf787411fbbedd23790837b36bcdc6774c97ddde),
  [`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/collection@2.0.0-next.8
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/collection@2.0.0-next.7
  - @zag-js/anatomy@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/collection@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Minor Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `reason` to `onSelectionChange`, `onExpandedChange`
  and `onCheckedChange` details, including expansion that finishes after `loadChildren`.

  - Remove `aria-current` from selected nodes. `aria-selected` already marks them.

  - Speed up large trees: on 10k nodes, checked state drops from ~450ms to ~4ms per render, and rendering and keyboard
    navigation get 3–5x faster.

  - Fix a finished or canceled rename refocusing the input.

  - Fix select-all only working with Cmd: Ctrl+A now works on Windows and Linux.

  - Fix `*` adding leaf nodes to `expandedValue`. It now opens only the sibling branches.

  - Fix `api.select([...])` selecting several nodes in single selection, and adding duplicates.

  - Fix node checkboxes having no accessible name. Each is now labelled by its node's text.

  - Fix Shift+ArrowDown and Shift+ArrowUp extending the selection one node too far in Vue and Svelte.

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/collection@2.0.0-next.5
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5

## 2.0.0-next.4

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix clicking a button or link inside a node, such as an
  actions menu trigger, selecting the node.

  - Fix the tree having no tabbable row when the focused node is removed or hidden in a collapsed branch.

- Updated dependencies [[`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9),
  [`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633)]:
  - @zag-js/collection@2.0.0-next.4
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- [#3326](https://github.com/chakra-ui/zag/pull/3326)
  [`f4ca6a3`](https://github.com/chakra-ui/zag/commit/f4ca6a3f00a0659aaf4a3b1c980fb56f09648cbe) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - Fixed issue where a branch node with no descendants (e.g. an
  async branch whose children haven't loaded) reported a checked state of `true`. It now reports `false`.
- Updated dependencies []:
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/collection@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2
  - @zag-js/collection@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2

## 2.0.0-next.1

### Major Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`253a586`](https://github.com/chakra-ui/zag/commit/253a586896da8a0d009abfe20f15de9c0c146256) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - **Breaking:** Rename `getCellProps` to `getNodeCellProps`
  for consistency with the other node-scoped tree-view APIs.

  ### Migration

  ```diff
  - api.getCellProps(nodeProps)
  + api.getNodeCellProps(nodeProps)
  ```

### Patch Changes

- Updated dependencies [[`1b6233d`](https://github.com/chakra-ui/zag/commit/1b6233d09bd8f0076f2b282bd8f5a58d8c65260b)]:
  - @zag-js/collection@2.0.0-next.1
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1

## 2.0.0-next.0

## 1.49.1

### Patch Changes

- [`0606dd0`](https://github.com/chakra-ui/zag/commit/0606dd01050b4cec5c3db0b80d23632dbee991b2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix tree view node checkboxes having no accessible name. Each
  checkbox is now labelled by its node's text.

- [`b259147`](https://github.com/chakra-ui/zag/commit/b259147c63468c73f662ea86d555202fb0232812) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix Shift+ArrowDown and Shift+ArrowUp extending the selection
  one node too far in Vue and Svelte.
- Updated dependencies []:
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/collection@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/collection@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`3a7857a`](https://github.com/chakra-ui/zag/commit/3a7857a9581187f84708594ceb1d75769b2cc20e),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dom-query@1.48.0
  - @zag-js/collection@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Patch Changes

- [#3509](https://github.com/chakra-ui/zag/pull/3509)
  [`a93f655`](https://github.com/chakra-ui/zag/commit/a93f655a9f636cd9d0df6175a061699bb7d9fd58) Thanks
  [@b84330808](https://github.com/b84330808)! - - Fix typeahead ignoring the lowercase `a` key.
- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/collection@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- [#3397](https://github.com/chakra-ui/zag/pull/3397)
  [`b7e72e4`](https://github.com/chakra-ui/zag/commit/b7e72e44b923bc9c35a48984053e89bba703134a) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - Fixed the rename input not receiving focus when renaming starts
  with `F2` in adapters that patch the DOM after the state change, such as Vue. The input value sync and focus now run
  on the next frame, once the input is rendered.
- Updated dependencies []:
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/collection@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`9a21994`](https://github.com/chakra-ui/zag/commit/9a21994abaa44bfec4e3afbe942da6bf6eddba68),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/collection@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/collection@1.44.0
  - @zag-js/utils@1.44.0

## 1.43.3

### Patch Changes

- [`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Write optional properties as explicit `?: T | undefined` instead
  of wrapping them in `Partial` from `@zag-js/types`.

  That export shadowed the built-in `Partial`, which changed what `Partial<T>` meant in every file importing it and
  broke `@vue/compiler-sfc` on `interface X extends Partial<Y>`. Types like `IntlTranslations` and `ElementIds` are now
  plain interfaces. Passing a single translation key still works.

- Updated dependencies [[`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13)]:
  - @zag-js/types@1.43.3
  - @zag-js/dom-query@1.43.3
  - @zag-js/core@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/collection@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/collection@1.43.2
  - @zag-js/anatomy@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/collection@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/collection@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/collection@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dom-query@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/collection@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dom-query@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/collection@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1

## 1.41.0

### Patch Changes

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/collection@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/collection@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dom-query@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/collection@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dom-query@1.39.1

## 1.39.0

### Patch Changes

- [`4049a49`](https://github.com/chakra-ui/zag/commit/4049a494cb3d09aedf6a0b40db48d285c4e86725) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-checked` and `data-indeterminate` attributes to item and
  branch control elements for styling based on checked state.

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/collection@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dom-query@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/collection@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dom-query@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/collection@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dom-query@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/collection@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/collection@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dom-query@1.37.0

## 1.36.0

### Patch Changes

- [`e167d02`](https://github.com/chakra-ui/zag/commit/e167d026029d4b5ab9524bf889c9fd94d7f47d27) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `translations` prop for localization of hardcoded
  accessibility labels in clipboard, navigation-menu, popover, select, timer, toast, and tree-view machines (fixes
  #3004)
- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/collection@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/collection@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dom-query@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/collection@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/dom-query@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/collection@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dom-query@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/collection@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dom-query@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/collection@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dom-query@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/collection@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dom-query@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/collection@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1

## 1.33.0

### Patch Changes

- [`a908644`](https://github.com/chakra-ui/zag/commit/a9086445116a272c7ac7b761fec3873c43c41a96) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix initial focus issue when the first node or branch is disabled.
  Added `skip` option to `getFirstNode()` (matching `getLastNode()`) to respect collapsed branches. The initial focus
  now correctly targets the first visible non-disabled node.
- Updated dependencies [[`a908644`](https://github.com/chakra-ui/zag/commit/a9086445116a272c7ac7b761fec3873c43c41a96)]:
  - @zag-js/collection@1.33.0
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/dom-query@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/collection@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/dom-query@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/collection@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/dom-query@1.31.1

## 1.31.0

### Minor Changes

- [`57478b8`](https://github.com/chakra-ui/zag/commit/57478b87d44e82b3553e131a090d3bc80faacd7c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Added `scrollToIndexFn` prop to enable keyboard navigation in
  virtualized trees
  - **[Breaking]:** `getVisibleNodes()` now returns `{ node, indexPath }[]` instead of `node[]`. Returning the index
    path perhaps the most useful use of this function, hence the change.

  **Migration:**

  ```tsx
  // Before
  const nodes = api.getVisibleNodes()
  nodes.forEach((node) => console.log(node.id))

  // After
  const visibleNodes = api.getVisibleNodes()
  visibleNodes.forEach(({ node }) => console.log(node.id))
  ```

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/collection@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/dom-query@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/collection@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/dom-query@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/collection@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/dom-query@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/collection@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/dom-query@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/anatomy@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/collection@1.28.0
  - @zag-js/utils@1.28.0

## 1.27.1

### Patch Changes

- [#2822](https://github.com/chakra-ui/zag/pull/2822)
  [`a372b95`](https://github.com/chakra-ui/zag/commit/a372b955911f78632665c7df86365414f64ac1f0) Thanks
  [@nelsonlaidev](https://github.com/nelsonlaidev)! - Export missing types

- Updated dependencies []:
  - @zag-js/anatomy@1.27.1
  - @zag-js/core@1.27.1
  - @zag-js/types@1.27.1
  - @zag-js/collection@1.27.1
  - @zag-js/utils@1.27.1
  - @zag-js/dom-query@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/dom-query@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/collection@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/collection@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/dom-query@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/collection@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/dom-query@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/collection@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/dom-query@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/collection@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/dom-query@1.26.2

## 1.26.1

### Patch Changes

- [`2189d00`](https://github.com/chakra-ui/zag/commit/2189d009d758228318fdbea3da2e951d7792f141) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fixed issue where pressing `F2` on any tree node would lock
  navigation and prevent selecting other nodes.
  - The rename feature now requires the `canRename` callback to be explicitly provided, making it opt-in rather than
    opt-out.
- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/collection@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/dom-query@1.26.1

## 1.26.0

### Minor Changes

- [`3a2c24f`](https://github.com/chakra-ui/zag/commit/3a2c24f5faa53d9cf19a3e549d87daa5ef5462cd) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for renaming tree node labels with validation and
  control features.

  This feature enables users to edit tree node labels inline, unlocking use cases like file explorers, folder management
  systems, content hierarchies, and any tree-based interface where users need to rename items.

  ## Key Features

  ### Basic Renaming
  - Press `F2` on any node to enter rename mode
  - Input is automatically focused and synced with current label
  - Press `Enter` to submit or `Escape` to cancel
  - Blur event automatically submits changes
  - IME composition events are properly handled for international input

  ### Validation & Control
  - **`canRename`** - Control which nodes are renameable based on node type or custom logic
  - **`onRenameStart`** - Called when rename mode starts (useful for analytics, showing hints)
  - **`onBeforeRename`** - Validate rename before accepting (e.g., prevent duplicates, empty names)
  - **Empty name prevention** - Automatically stays in rename mode if submitted name is empty/whitespace
  - **Label trimming** - Labels are automatically trimmed before being passed to callbacks
  - **`onRenameComplete`** - Handle the rename and update your collection

  ### Styling & Visual State
  - **`data-renaming`** attribute - Added to both item and branch elements when in rename mode for easy styling
  - **`nodeState.renaming`** - Boolean property to check if a node is currently being renamed

  ## API

  ```tsx
  const [collection, setCollection] = useState(initialCollection)

  useMachine(tree.machine, {
    collection,

    // Control which nodes can be renamed
    canRename: (node, indexPath) => {
      // Only allow renaming leaf nodes (files), not branches (folders)
      return !node.children
    },

    // Called when rename mode starts
    onRenameStart: (details) => {
      // details contains: { value, node, indexPath }
      console.log("Started renaming:", details.node.name)
      // Track analytics, show hints, etc.
    },

    // Validate before accepting rename
    onBeforeRename: (details) => {
      // Note: details.label is already trimmed by the machine

      // Prevent empty names
      if (!details.label) return false

      // Prevent duplicate names at the same level
      const parentPath = details.indexPath.slice(0, -1)
      const parent = parentPath.length > 0 ? collection.at(parentPath) : collection.rootNode
      const siblings = parent?.children || []

      const hasDuplicate = siblings.some((sibling) => sibling.name === details.label && sibling.id !== details.value)

      return !hasDuplicate
    },

    // Handle successful rename
    onRenameComplete: (details) => {
      // details contains: { value, label (trimmed), indexPath }
      const node = collection.at(details.indexPath)
      const updatedCollection = collection.replace(details.indexPath, {
        ...node,
        name: details.label,
      })
      setCollection(updatedCollection)
    },
  })
  ```

  ## Component Integration

  ```tsx
  const TreeNode = ({ node, indexPath, api }) => {
    const nodeState = api.getNodeState({ node, indexPath })

    return (
      <div {...api.getItemProps({ node, indexPath })}>
        <FileIcon />

        {/* Show text when not renaming */}
        <span
          {...api.getItemTextProps({ node, indexPath })}
          style={{ display: nodeState.renaming ? "none" : "inline" }}
        >
          {node.name}
        </span>

        {/* Show input when renaming */}
        <input {...api.getNodeRenameInputProps({ node, indexPath })} />
      </div>
    )
  }
  ```

  ## Programmatic API

  ```tsx
  // Start renaming a node
  api.startRenaming(nodeValue)

  // Submit rename with new label
  api.submitRenaming(nodeValue, newLabel)

  // Cancel renaming
  api.cancelRenaming()
  ```

  ## Node State & Styling

  The `nodeState` now includes a `renaming` property to track rename mode:

  ```tsx
  const nodeState = api.getNodeState({ node, indexPath })
  // nodeState.renaming -> boolean
  ```

  Both `getItemProps` and `getBranchControlProps` now include a `data-renaming` attribute for styling:

  ```css
  /* Style items being renamed */
  [data-part="item"][data-renaming] {
    outline: 2px solid blue;
  }

  /* Style branch controls being renamed */
  [data-part="branch-control"][data-renaming] {
    background: rgba(0, 0, 255, 0.1);
  }
  ```

  ## Use Cases Unlocked
  1. **File Explorers** - Allow users to rename files and folders with validation
  2. **Content Management** - Edit page titles, categories, or navigation items in-place
  3. **Folder Organization** - Rename folders with duplicate prevention
  4. **Project Management** - Edit task names, project hierarchies
  5. **Knowledge Bases** - Rename articles, sections, or categories inline

  ## Example: File Explorer with Smart Validation

  ```tsx
  useMachine(tree.machine, {
    collection,

    canRename: (node, indexPath) => {
      // Prevent renaming system files
      if (node.system) return false
      // Prevent renaming locked files
      if (node.locked) return false
      // Only allow renaming files, not folders
      return !node.children
    },

    onBeforeRename: (details) => {
      // Note: details.label is already trimmed

      // Check file extension rules
      if (!details.label.includes(".")) {
        console.error("File must have an extension")
        return false
      }

      // Validate file name characters
      if (/[<>:"/\\|?*]/.test(details.label)) {
        console.error("Invalid characters in filename")
        return false
      }

      return true
    },

    onRenameComplete: (details) => {
      // Update collection and sync to backend
      const node = collection.at(details.indexPath)
      const updatedCollection = collection.replace(details.indexPath, {
        ...node,
        name: details.label,
        lastModified: new Date(),
      })
      setCollection(updatedCollection)

      // Sync to server
      api.renameFile(details.value, details.label)
    },
  })
  ```

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/collection@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/dom-query@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/collection@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/dom-query@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/collection@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dom-query@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/collection@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/dom-query@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/collection@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dom-query@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/collection@1.23.0
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies [[`4790d22`](https://github.com/chakra-ui/zag/commit/4790d22ee49c02daafad02aa4f5beb5fcdd507f7)]:
  - @zag-js/collection@1.22.1
  - @zag-js/anatomy@1.22.1
  - @zag-js/core@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/utils@1.22.1
  - @zag-js/dom-query@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/collection@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/collection@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/dom-query@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/anatomy@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/collection@1.21.8
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.7
  - @zag-js/core@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/collection@1.21.7
  - @zag-js/utils@1.21.7
  - @zag-js/dom-query@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/collection@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/dom-query@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/collection@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/dom-query@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies [[`d07647c`](https://github.com/chakra-ui/zag/commit/d07647cc53cec91d126653dec056c7dd7f9805a7)]:
  - @zag-js/collection@1.21.4
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/dom-query@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/collection@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/dom-query@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/collection@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/dom-query@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/collection@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/dom-query@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/collection@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/dom-query@1.21.0

## 1.20.1

### Patch Changes

- [`c4061c8`](https://github.com/chakra-ui/zag/commit/c4061c8b4f0eaec9d51ff0a4846b2efad01fe4dd) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where tree view doesn't scroll into view when content
  overflows.

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/collection@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/dom-query@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/collection@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dom-query@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/collection@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/dom-query@1.19.0

## 1.18.5

### Patch Changes

- [`1b13205`](https://github.com/chakra-ui/zag/commit/1b1320589e8956afe7823aca3075f64574d7f8ad) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `onExpandedChange`, `onSelectionChange` and
  `onFocusChange` doesn't infer the tree node types

- [`59a7bfb`](https://github.com/chakra-ui/zag/commit/59a7bfb7215b4c9d13d11487f50ad852cd8347a9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue destructuring returned api could throw an ESLint
  `unbound-method` warning

- Updated dependencies []:
  - @zag-js/anatomy@1.18.5
  - @zag-js/core@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/collection@1.18.5
  - @zag-js/utils@1.18.5
  - @zag-js/dom-query@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies [[`8d0179b`](https://github.com/chakra-ui/zag/commit/8d0179b282dc6bedbd7d782192c82df872bf5697)]:
  - @zag-js/collection@1.18.4
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/dom-query@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/collection@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/dom-query@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`3b583f8`](https://github.com/chakra-ui/zag/commit/3b583f8e71dcf625d09d895f90e26e454b725cc5),
  [`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/collection@1.18.2
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/dom-query@1.18.2

## 1.18.1

### Patch Changes

- [`1da9046`](https://github.com/chakra-ui/zag/commit/1da90469c28d201f388cbdc1291034a5c1867060) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `id` in the tree node state

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/collection@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/dom-query@1.18.1

## 1.18.0

### Patch Changes

- [`6092c58`](https://github.com/chakra-ui/zag/commit/6092c58dd37289debb54360038d7b77a58bcdc0f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for rendering tree items as links

- Updated dependencies []:
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/collection@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/dom-query@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/collection@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/dom-query@1.17.4

## 1.17.3

### Patch Changes

- [`bc70411`](https://github.com/chakra-ui/zag/commit/bc7041187e5b8dc950c7e6b57aadc1e50b8a3850) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix tree traversal for querying last node.

- Updated dependencies [[`bc70411`](https://github.com/chakra-ui/zag/commit/bc7041187e5b8dc950c7e6b57aadc1e50b8a3850)]:
  - @zag-js/collection@1.17.3
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/dom-query@1.17.3

## 1.17.2

### Patch Changes

- [`2ce6e5c`](https://github.com/chakra-ui/zag/commit/2ce6e5c2296d07c16220eb85fbd720a5b33e1f48) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose node details in `onExpandChange`, `onSelectionChange` and
  `onFocusChange`

- Updated dependencies [[`2ce6e5c`](https://github.com/chakra-ui/zag/commit/2ce6e5c2296d07c16220eb85fbd720a5b33e1f48)]:
  - @zag-js/collection@1.17.2
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/dom-query@1.17.2

## 1.17.1

### Patch Changes

- [`05084b6`](https://github.com/chakra-ui/zag/commit/05084b68ac69a0cee4d4b532beba454ed9336d5f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where clicking a branch with indeterminate state
  doesn't check its child nodes.
  - Remove `aria-busy` attribute from branch trigger when not loading children.
- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/collection@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/dom-query@1.17.1

## 1.17.0

### Minor Changes

- [`f4015be`](https://github.com/chakra-ui/zag/commit/f4015becaf1eab89db527df2cd3c16332ef0bdfb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `getItemCheckboxProps` to `getNodeCheckboxProps` since it
  can be used in both items and branches

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/collection@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/dom-query@1.17.0

## 1.16.0

### Minor Changes

- [`f0545c6`](https://github.com/chakra-ui/zag/commit/f0545c61ef151e5e4480b0cc1d7401dda4653094) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for checkbox state for checkbox trees via
  `defaultCheckedValue`, `checkedValue`, `onCheckedChange` props
  - Add callback for when `loadChildren` fails via `onLoadChildrenError` prop
  - Add `api.getCheckedMap` method to get the checked state of all nodes

- [`075404e`](https://github.com/chakra-ui/zag/commit/075404e6f3722522fc50f790f9498601b94e2e15) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `api.collapse` and `api.deselect` throws error
  when called without arguments

### Patch Changes

- Updated dependencies [[`f0545c6`](https://github.com/chakra-ui/zag/commit/f0545c61ef151e5e4480b0cc1d7401dda4653094),
  [`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/collection@1.16.0
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies [[`3de5dd0`](https://github.com/chakra-ui/zag/commit/3de5dd059f847bd68cafaae230e706783ff43dc6)]:
  - @zag-js/collection@1.15.7
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/dom-query@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies [[`bb9b1e1`](https://github.com/chakra-ui/zag/commit/bb9b1e128ee9ff6318bbbbb2505c192435f05d1e)]:
  - @zag-js/collection@1.15.6
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/dom-query@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/collection@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/dom-query@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/anatomy@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/collection@1.15.4
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.3
  - @zag-js/core@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/collection@1.15.3
  - @zag-js/utils@1.15.3
  - @zag-js/dom-query@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/collection@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/dom-query@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies [[`af01eeb`](https://github.com/chakra-ui/zag/commit/af01eebf013dd9c16821474a26d846f502530feb)]:
  - @zag-js/collection@1.15.1
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/dom-query@1.15.1

## 1.15.0

### Minor Changes

- [#2498](https://github.com/chakra-ui/zag/pull/2498)
  [`ce98b54`](https://github.com/chakra-ui/zag/commit/ce98b54a9cf6c241bc15ce5bbb017797438ecdc6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support lazy loading node children

### Patch Changes

- Updated dependencies [[`ce98b54`](https://github.com/chakra-ui/zag/commit/ce98b54a9cf6c241bc15ce5bbb017797438ecdc6)]:
  - @zag-js/collection@1.15.0
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/dom-query@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/collection@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/dom-query@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/collection@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/dom-query@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/collection@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/dom-query@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/collection@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/dom-query@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/collection@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/dom-query@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/collection@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/dom-query@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies [[`eb31845`](https://github.com/chakra-ui/zag/commit/eb318457bea7f7a2dc3a219f463dcd74f8acd49e)]:
  - @zag-js/collection@1.12.1
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/dom-query@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/collection@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/dom-query@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies [[`a2ee03f`](https://github.com/chakra-ui/zag/commit/a2ee03f8a6fd7bd7baf4143ecda2efe5cff5a860)]:
  - @zag-js/collection@1.11.0
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/dom-query@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/collection@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/dom-query@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/collection@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/dom-query@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/collection@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/dom-query@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/collection@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/dom-query@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies [[`490dd9f`](https://github.com/chakra-ui/zag/commit/490dd9fa6355eb25c6bbb77406cae24835453af5)]:
  - @zag-js/collection@1.9.0
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/dom-query@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/collection@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/collection@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [[`0cb6c0e`](https://github.com/chakra-ui/zag/commit/0cb6c0e70193b8a30c17c96f2b739be215f266ed),
  [`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/collection@1.8.0
  - @zag-js/core@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/collection@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/dom-query@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/collection@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/dom-query@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/collection@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/dom-query@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/collection@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/dom-query@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/collection@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/dom-query@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies [[`469d927`](https://github.com/chakra-ui/zag/commit/469d927388e32ebafb8db22f6ad199b15b65b0bb)]:
  - @zag-js/collection@1.4.2
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/dom-query@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/collection@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/dom-query@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/collection@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/dom-query@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/collection@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/dom-query@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/collection@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/dom-query@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/collection@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/dom-query@1.3.1

## 1.3.0

### Patch Changes

- [`01566a1`](https://github.com/chakra-ui/zag/commit/01566a171ef426410b29b881fe1014bd26c2f86f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where machines that hold complex objects

- Updated dependencies []:
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/collection@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dom-query@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/collection@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/dom-query@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/collection@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/dom-query@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/collection@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/dom-query@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies [[`2fdf79c`](https://github.com/chakra-ui/zag/commit/2fdf79c82a5cbfa876adc858886ce22b8b52d8fb)]:
  - @zag-js/collection@1.0.2
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/dom-query@1.0.2

## 1.0.1

### Patch Changes

- [`9883753`](https://github.com/chakra-ui/zag/commit/98837532c3b9c3f3698eee4e158e4318194361f6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `<component>.Machine` type to help when typecasting generic
  components like combobox and select.

  Here's an example of the combobox component:

  ```ts
  interface Item {
    code: string
    label: string
  }

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
  })
  ```

- Updated dependencies []:
  - @zag-js/anatomy@1.0.1
  - @zag-js/core@1.0.1
  - @zag-js/types@1.0.1
  - @zag-js/collection@1.0.1
  - @zag-js/utils@1.0.1
  - @zag-js/dom-query@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/collection@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/dom-query@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/collection@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/collection@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/dom-query@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/collection@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/dom-query@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/collection@0.81.2
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/collection@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/dom-query@0.81.1

## 0.81.0

### Patch Changes

- [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor and streamline packages

- Updated dependencies [[`2e4ae72`](https://github.com/chakra-ui/zag/commit/2e4ae729818cd334d9cfe4ddb15c14dc2aabb6bb),
  [`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/collection@0.81.0
  - @zag-js/dom-query@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/dom-event@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/collection@0.80.0
  - @zag-js/utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/collection@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/dom-event@0.79.3
  - @zag-js/dom-query@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/dom-query@0.79.2
  - @zag-js/dom-event@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/collection@0.79.2
  - @zag-js/utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/collection@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/dom-event@0.79.1
  - @zag-js/dom-query@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/collection@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/dom-event@0.79.0
  - @zag-js/dom-query@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/collection@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/dom-event@0.78.3
  - @zag-js/dom-query@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/dom-event@0.78.2
  - @zag-js/anatomy@0.78.2
  - @zag-js/core@0.78.2
  - @zag-js/types@0.78.2
  - @zag-js/collection@0.78.2
  - @zag-js/utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.1
  - @zag-js/core@0.78.1
  - @zag-js/types@0.78.1
  - @zag-js/collection@0.78.1
  - @zag-js/utils@0.78.1
  - @zag-js/dom-event@0.78.1
  - @zag-js/dom-query@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/collection@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/dom-event@0.78.0
  - @zag-js/dom-query@0.78.0

## 0.77.1

### Patch Changes

- [`da4bdce`](https://github.com/chakra-ui/zag/commit/da4bdcece6bbe746975d822a035ff4a314bea996) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-*` attributes to branch content

- Updated dependencies []:
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/collection@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/dom-event@0.77.1
  - @zag-js/dom-query@0.77.1

## 0.77.0

### Minor Changes

- [`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor treeview to use the new tree collection for better
  rendering and logic management.

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/collection@0.77.0
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
  - @zag-js/dom-event@0.77.0
  - @zag-js/core@0.77.0
  - @zag-js/anatomy@0.77.0
  - @zag-js/types@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.76.0
  - @zag-js/core@0.76.0
  - @zag-js/types@0.76.0
  - @zag-js/utils@0.76.0
  - @zag-js/dom-event@0.76.0
  - @zag-js/dom-query@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/dom-event@0.75.0
  - @zag-js/dom-query@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/dom-event@0.74.2
  - @zag-js/dom-query@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dom-event@0.74.1
  - @zag-js/dom-query@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/dom-event@0.74.0
  - @zag-js/dom-query@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/dom-event@0.73.1
  - @zag-js/dom-query@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/dom-event@0.73.0
  - @zag-js/dom-query@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/dom-event@0.72.0
  - @zag-js/dom-query@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/anatomy@0.71.0
  - @zag-js/types@0.71.0
  - @zag-js/utils@0.71.0
  - @zag-js/dom-event@0.71.0
  - @zag-js/dom-query@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/dom-event@0.70.0
  - @zag-js/dom-query@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-event@0.69.0
  - @zag-js/dom-query@0.69.0
  - @zag-js/anatomy@0.69.0
  - @zag-js/core@0.69.0
  - @zag-js/types@0.69.0
  - @zag-js/utils@0.69.0

## 0.68.1

### Patch Changes

- [`cafa231`](https://github.com/chakra-ui/zag/commit/cafa2316112cd86f88306bfd1656ba250a782a45) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where programmatic selection does not account for
  singular selection

- Updated dependencies []:
  - @zag-js/anatomy@0.68.1
  - @zag-js/core@0.68.1
  - @zag-js/types@0.68.1
  - @zag-js/utils@0.68.1
  - @zag-js/dom-event@0.68.1
  - @zag-js/dom-query@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/dom-event@0.68.0
  - @zag-js/dom-query@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dom-event@0.67.0
  - @zag-js/dom-query@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/dom-event@0.66.1
  - @zag-js/dom-query@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.0
  - @zag-js/core@0.66.0
  - @zag-js/types@0.66.0
  - @zag-js/utils@0.66.0
  - @zag-js/dom-event@0.66.0
  - @zag-js/dom-query@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.1
  - @zag-js/core@0.65.1
  - @zag-js/types@0.65.1
  - @zag-js/utils@0.65.1
  - @zag-js/dom-event@0.65.1
  - @zag-js/dom-query@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/dom-event@0.65.0
  - @zag-js/dom-query@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/dom-event@0.64.0
  - @zag-js/dom-query@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/dom-event@0.63.0
  - @zag-js/anatomy@0.63.0
  - @zag-js/core@0.63.0
  - @zag-js/types@0.63.0
  - @zag-js/utils@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/anatomy@0.62.1
  - @zag-js/types@0.62.1
  - @zag-js/utils@0.62.1
  - @zag-js/dom-event@0.62.1
  - @zag-js/dom-query@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/dom-event@0.62.0
  - @zag-js/dom-query@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/dom-event@0.61.1
  - @zag-js/dom-query@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/dom-event@0.61.0
  - @zag-js/dom-query@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/dom-event@0.60.0
  - @zag-js/dom-query@0.60.0

## 0.59.0

### Patch Changes

- [`0188938`](https://github.com/chakra-ui/zag/commit/01889388bae27a432104554dba7ab35c2eef96c7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where inputs could not be used within tree

- Updated dependencies []:
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/dom-event@0.59.0
  - @zag-js/dom-query@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/dom-event@0.58.3
  - @zag-js/dom-query@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/dom-event@0.58.2
  - @zag-js/dom-query@0.58.2

## 0.58.1

### Patch Changes

- [`fe9671e`](https://github.com/chakra-ui/zag/commit/fe9671e093733f43798212cc69847266f27e1d3f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where some api methods throw due to `Array <> Proxy`
  inconsistencies

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/dom-event@0.58.1
  - @zag-js/dom-query@0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/dom-event@0.58.0
  - @zag-js/anatomy@0.58.0
  - @zag-js/core@0.58.0
  - @zag-js/types@0.58.0
  - @zag-js/utils@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.57.0
  - @zag-js/core@0.57.0
  - @zag-js/types@0.57.0
  - @zag-js/utils@0.57.0
  - @zag-js/dom-event@0.57.0
  - @zag-js/dom-query@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/dom-event@0.56.1
  - @zag-js/dom-query@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/dom-event@0.56.0
  - @zag-js/dom-query@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/dom-event@0.55.0
  - @zag-js/dom-query@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/dom-event@0.54.0
  - @zag-js/dom-query@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/dom-event@0.53.0
  - @zag-js/dom-query@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/dom-event@0.52.0
  - @zag-js/dom-query@0.52.0

## 0.51.2

### Patch Changes

- [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where keydown event might not fire in React due to
  `nativeEvent` currentTarget not been set sometimes.

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c),
  [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/core@0.51.2
  - @zag-js/dom-event@0.51.2
  - @zag-js/dom-query@0.51.2
  - @zag-js/anatomy@0.51.2
  - @zag-js/types@0.51.2
  - @zag-js/utils@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.1
  - @zag-js/core@0.51.1
  - @zag-js/types@0.51.1
  - @zag-js/utils@0.51.1
  - @zag-js/dom-event@0.51.1
  - @zag-js/dom-query@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/dom-event@0.51.0
  - @zag-js/dom-query@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/dom-event@0.50.0
  - @zag-js/dom-query@0.50.0

## 0.49.0

### Minor Changes

- [`9b379db`](https://github.com/chakra-ui/zag/commit/9b379db27efa01207772551d95995a28d9ad206f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `data-docused` to `data-focus` for consistency

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/dom-event@0.49.0
  - @zag-js/dom-query@0.49.0

## 0.48.0

### Minor Changes

- [`c7b781c`](https://github.com/chakra-ui/zag/commit/c7b781c937378dcf45f07e8333360d913fc9f8f1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Rename some properties for better consistency:
  - `id` -> `value`
  - `expandedIds` -> `expandedValue`
  - `selectedIds` -> `selectedValue`

- [#1435](https://github.com/chakra-ui/zag/pull/1435)
  [`23ed828`](https://github.com/chakra-ui/zag/commit/23ed8283e8190fc9fb6496f4ba8c5eff78bda2d7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Rename `api.getItemState` properties
  - `isDisabled` -> `disabled`
  - `isFocused` -> `focused`
  - `isSelected` -> `selected`
  - Rename `api.getBranchState` properties
    - `isExpanded` -> `expanded`

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/dom-event@0.48.0
  - @zag-js/dom-query@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/dom-event@0.47.0
  - @zag-js/dom-query@0.47.0
  - @zag-js/mutation-observer@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/dom-event@0.46.0
  - @zag-js/dom-query@0.46.0
  - @zag-js/mutation-observer@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/dom-event@0.45.0
  - @zag-js/dom-query@0.45.0
  - @zag-js/mutation-observer@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/dom-event@0.44.0
  - @zag-js/dom-query@0.44.0
  - @zag-js/mutation-observer@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/dom-event@0.43.0
  - @zag-js/dom-query@0.43.0
  - @zag-js/mutation-observer@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies [[`6122eee`](https://github.com/chakra-ui/zag/commit/6122eee55632899cbaa3cb5505625a25df57f7ce)]:
  - @zag-js/dom-event@0.42.0
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0
  - @zag-js/mutation-observer@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-event@0.41.0
  - @zag-js/dom-query@0.41.0
  - @zag-js/mutation-observer@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/dom-event@0.40.0
  - @zag-js/dom-query@0.40.0
  - @zag-js/mutation-observer@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.39.0
  - @zag-js/core@0.39.0
  - @zag-js/types@0.39.0
  - @zag-js/utils@0.39.0
  - @zag-js/dom-event@0.39.0
  - @zag-js/dom-query@0.39.0
  - @zag-js/mutation-observer@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.1
  - @zag-js/core@0.38.1
  - @zag-js/types@0.38.1
  - @zag-js/utils@0.38.1
  - @zag-js/dom-event@0.38.1
  - @zag-js/dom-query@0.38.1
  - @zag-js/mutation-observer@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.0
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0
  - @zag-js/utils@0.38.0
  - @zag-js/dom-event@0.38.0
  - @zag-js/dom-query@0.38.0
  - @zag-js/mutation-observer@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.3
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3
  - @zag-js/utils@0.37.3
  - @zag-js/dom-event@0.37.3
  - @zag-js/dom-query@0.37.3
  - @zag-js/mutation-observer@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.2
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2
  - @zag-js/utils@0.37.2
  - @zag-js/dom-event@0.37.2
  - @zag-js/dom-query@0.37.2
  - @zag-js/mutation-observer@0.37.2

## 0.37.1

### Patch Changes

- [`d9d5263`](https://github.com/chakra-ui/zag/commit/d9d52636fbd3a731a4764b865ac82afd4f163baf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `splitProps` function to improve DX of creating custom
  components on top of Zag.js

- Updated dependencies []:
  - @zag-js/anatomy@0.37.1
  - @zag-js/core@0.37.1
  - @zag-js/types@0.37.1
  - @zag-js/utils@0.37.1
  - @zag-js/dom-event@0.37.1
  - @zag-js/dom-query@0.37.1
  - @zag-js/mutation-observer@0.37.1

## 0.37.0

### Minor Changes

- [`4a7d739`](https://github.com/chakra-ui/zag/commit/4a7d73970df14a27473c3dda44f7fb24ef236ebb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Change value type for `expandedIds` and `selectedIds` from
  `Set<string>` to `string[]`

### Patch Changes

- [`025b98f`](https://github.com/chakra-ui/zag/commit/025b98fbe41980c19e7d96ed2a4d18012bf5cc7d) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Add missing getBranchIndicator fn

- [`d90da1c`](https://github.com/chakra-ui/zag/commit/d90da1cb825964a5ad80f2e2ac7cdc47d0293ff1) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Allow users to open links in tree view

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/dom-event@0.37.0
  - @zag-js/anatomy@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/utils@0.37.0
  - @zag-js/dom-query@0.37.0
  - @zag-js/mutation-observer@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.3
  - @zag-js/core@0.36.3
  - @zag-js/types@0.36.3
  - @zag-js/utils@0.36.3
  - @zag-js/dom-event@0.36.3
  - @zag-js/dom-query@0.36.3
  - @zag-js/mutation-observer@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.2
  - @zag-js/core@0.36.2
  - @zag-js/types@0.36.2
  - @zag-js/utils@0.36.2
  - @zag-js/dom-event@0.36.2
  - @zag-js/dom-query@0.36.2
  - @zag-js/mutation-observer@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.1
  - @zag-js/core@0.36.1
  - @zag-js/types@0.36.1
  - @zag-js/utils@0.36.1
  - @zag-js/dom-event@0.36.1
  - @zag-js/dom-query@0.36.1
  - @zag-js/mutation-observer@0.36.1

## 0.36.0

### Minor Changes

- [`6671d75`](https://github.com/chakra-ui/zag/commit/6671d7539a647827e685b235d72aec477cc51765) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Extend tree view parts

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.0
  - @zag-js/core@0.36.0
  - @zag-js/types@0.36.0
  - @zag-js/utils@0.36.0
  - @zag-js/dom-event@0.36.0
  - @zag-js/dom-query@0.36.0
  - @zag-js/mutation-observer@0.36.0

## 0.35.0

### Patch Changes

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36)]:
  - @zag-js/core@0.35.0
  - @zag-js/anatomy@0.35.0
  - @zag-js/types@0.35.0
  - @zag-js/utils@0.35.0
  - @zag-js/dom-event@0.35.0
  - @zag-js/dom-query@0.35.0
  - @zag-js/mutation-observer@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.34.0
  - @zag-js/core@0.34.0
  - @zag-js/types@0.34.0
  - @zag-js/utils@0.34.0
  - @zag-js/dom-event@0.34.0
  - @zag-js/dom-query@0.34.0
  - @zag-js/mutation-observer@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.33.2
  - @zag-js/core@0.33.2
  - @zag-js/types@0.33.2
  - @zag-js/utils@0.33.2
  - @zag-js/dom-event@0.33.2
  - @zag-js/dom-query@0.33.2
  - @zag-js/mutation-observer@0.33.2

## 0.33.1

### Patch Changes

- [`0f4dc57`](https://github.com/chakra-ui/zag/commit/0f4dc57a872f5e7be15f72b7e0c508285d481257) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where tree view machine types were not exported.

- Updated dependencies []:
  - @zag-js/core@0.33.1
  - @zag-js/anatomy@0.33.1
  - @zag-js/types@0.33.1
  - @zag-js/utils@0.33.1
  - @zag-js/dom-event@0.33.1
  - @zag-js/dom-query@0.33.1
  - @zag-js/mutation-observer@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [[`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511)]:
  - @zag-js/core@0.33.0
  - @zag-js/anatomy@0.33.0
  - @zag-js/types@0.33.0
  - @zag-js/utils@0.33.0
  - @zag-js/dom-event@0.33.0
  - @zag-js/dom-query@0.33.0
  - @zag-js/mutation-observer@0.33.0
