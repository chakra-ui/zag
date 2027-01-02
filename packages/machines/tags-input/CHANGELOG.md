# @zag-js/tags-input

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`e40b871`](https://github.com/chakra-ui/zag/commit/e40b8711fd831be740c291b2895e3adebbd1b6e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scrolling and keyboard navigation breaking
  when merged props replace an element's `id`.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`bf09c3e`](https://github.com/chakra-ui/zag/commit/bf09c3ebb9051bc3e44adee92b0e2c677bb09980) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Run `validate` on edited tags, and call
  `onValueInvalid` when an edit is rejected.

  - Fix editing a tag saving the raw text instead of running it through `normalizeValue`, which let in duplicates with
    extra spaces.

  - Fix the input text and caret changing when a controlled `inputValue` refuses an edit.

  - Fix the tags input still looking focused after it's disabled while focused.

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`4da12bd`](https://github.com/chakra-ui/zag/commit/4da12bdb3ce5ece77e67fa955e16f139f54dc072) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix the arrow keys landing on hidden tags.

  - Fix a late focus frame stealing focus from the field the user moved to.

  - Fix missing `data-focus` on the label and `data-disabled` on the input.

- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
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
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`e552ca4`](https://github.com/chakra-ui/zag/commit/e552ca41c081fcbb112d7fc070afb28f5df495f5) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Rename the delete trigger to a remove
  trigger. `npx @zag-js/codemod v2` makes these changes for you.

  ```diff
  - <button {...api.getItemDeleteTriggerProps(item)}>×</button>
  + <button {...api.getItemRemoveTriggerProps(item)}>×</button>
  ```

  The part is now `data-tags-input-item-remove-trigger`, `ids.itemDeleteTrigger` is `ids.itemRemoveTrigger`,
  `data-delete-intent` is `data-remove-intent`, and the `deleteTagTriggerLabel` and `tagDeleted` translations are
  `removeTagTriggerLabel` and `tagRemoved`.

  - **Breaking:** Submit each tag as its own value under `name`, instead of one comma-separated string. Render
    `getHiddenInputProps({ value })` per tag, and keep `getHiddenInputProps()` for `required` and form reset.

    ```tsx
    <>
      <input {...api.getHiddenInputProps()} />
      {api.value.map((value, index) => (
        <input key={index} {...api.getHiddenInputProps({ value })} />
      ))}
    </>
    ```

  - **Breaking:** Remove a single tag with `api.removeValue(value)`. `api.clearValue()` now only removes every tag; it
    used to take an item id.

  - **Breaking:** Remove `api.setValueAtIndex` and `api.clearInputValue`. Use `api.setValue(api.value.with(index, tag))`
    and `api.setInputValue("")`.

  - **Breaking:** Rename `api.atMax` to `api.isAtMax`, and `sanitizeValue` to `normalizeValue`.

  - **Breaking:** Write `onValueInvalid` reasons in kebab-case: `range-overflow` and `invalid-tag`.

  - **Breaking:** Remove `onPointerDownOutside` and `onFocusOutside`. `onInteractOutside` covers both, and its details
    hold `type`, `target` and `focusable` directly instead of under `event.detail`.

  - Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
    read-only state.

  - Add `reason` to `onValueChange`, `onInputValueChange` and `onHighlightChange` details.

  - Add a `duplicate` reason to `onValueInvalid`, for a typed or pasted tag that already exists.

  - Add a `hiddenInput` part to the hidden input.

  - Warn in development when `name` is set but the hidden input, or the per-tag inputs, aren't rendered.

  - Keep the typed text when a tag is rejected, so it can be fixed instead of retyped.

  - Fix a click outside right after an arrow key leaving the tag highlighted.

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5

## 2.0.0-next.4

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `api.highlightedValue` with the highlighted tag's
  value.

  - Add `values` to the `onValueInvalid` details with the tags that failed `validate`.

  - Fix `onHighlightChange` reporting the tag's DOM id instead of its value.

  - Fix pasting with `addOnPaste` skipping the checks a typed tag goes through. Each pasted tag is validated, empty
    segments are skipped, and the paste stops at `max` unless `allowOverflow` is set.

  - Keep the pasted text in the input when none of its tags can be added.

  - Fix a disabled `<fieldset>` not disabling the tags input.

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.
- Updated dependencies [[`cb8e73d`](https://github.com/chakra-ui/zag/commit/cb8e73dce228eb9eafb768e3e744fe35e9dac7f9),
  [`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633)]:
  - @zag-js/interact-outside@2.0.0-next.4
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/auto-resize@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4
  - @zag-js/live-region@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- Updated dependencies [[`76af82f`](https://github.com/chakra-ui/zag/commit/76af82f18e4897c7efd20ed298e0203b36b09932)]:
  - @zag-js/live-region@2.0.0-next.3
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/auto-resize@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3
  - @zag-js/interact-outside@2.0.0-next.3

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
  - @zag-js/auto-resize@2.0.0-next.2
  - @zag-js/interact-outside@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2
  - @zag-js/live-region@2.0.0-next.2

## 2.0.0-next.1

### Minor Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`d2b9972`](https://github.com/chakra-ui/zag/commit/d2b9972052c5f131aacb1a8e5e4fd3f31ce15e07) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Add `get<Part>State()` getters (e.g. `getTriggerState`,
  `getContentState`, `getRootState`), extending the existing `getItemState` convention to every part with derived state.

  ```ts
  const triggerState = dialog.getTriggerState({ value: "confirm" })
  // { value: "confirm", current: true, open: true }
  ```

## 1.49.1

### Patch Changes

- Updated dependencies [[`32b4885`](https://github.com/chakra-ui/zag/commit/32b4885079e69f0e211c0cd8ba8c54421485b469)]:
  - @zag-js/auto-resize@1.49.1
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/interact-outside@1.49.1
  - @zag-js/live-region@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/auto-resize@1.49.0
  - @zag-js/interact-outside@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0
  - @zag-js/live-region@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dom-query@1.48.0
  - @zag-js/interact-outside@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/auto-resize@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0
  - @zag-js/live-region@1.48.0

## 1.47.0

### Patch Changes

- [#3531](https://github.com/chakra-ui/zag/pull/3531)
  [`cfdcfb7`](https://github.com/chakra-ui/zag/commit/cfdcfb7a1fc03b7de458f2282532948903455f35) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix characters typed right after a delimiter being cleared along
  with the new tag's text.
  - Fix the edit input's auto-resize leaking when editing ends right after it starts.
  - Fix a tag staying highlighted after pressing Escape right after deleting the first tag, so a later Delete removed
    it.
  - Fix focus jumping back to the input when focus moves away right after editing a tag.
  - Fix a paste with `addOnPaste` adding tags and calling `onValueChange` after the component unmounts.
  - Fix a regex `delimiter` not creating tags while typing when it has flags (e.g. `/\p{P}/u`) or several characters,
    and matching anywhere in the input when it has alternatives.
- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1),
  [`4f463ba`](https://github.com/chakra-ui/zag/commit/4f463bafa0b501a4060808a18a695d8118223c46),
  [`60833ac`](https://github.com/chakra-ui/zag/commit/60833acda3f96b94c99464d0a2d3abbdeb5a87d5)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/interact-outside@1.47.0
  - @zag-js/live-region@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/auto-resize@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/auto-resize@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/interact-outside@2.0.0-next.1
  - @zag-js/live-region@2.0.0-next.1

## 2.0.0-next.0

### Major Changes

- [#3061](https://github.com/chakra-ui/zag/pull/3061)
  [`bd8e235`](https://github.com/chakra-ui/zag/commit/bd8e235819bfce769874e52672a3471ea4c0b0fe) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - **Breaking:** `editable` now defaults to `false`.

  Inline editing of existing tags (via double-click or pressing `Enter` on a highlighted tag) is now opt-in. Tags are
  add/remove only by default.

  ```diff
    tagsInput.machine({
      id: "tags",
  +   editable: true, // add this to preserve inline rename
    })
  ```

  ### Why
  - **Simpler default** — most usages only need add/remove, not inline rename
  - **Less surprise** — double-click to edit is a power-user feature that should be opted into
  - **Matches peers** — aligns with how other tag input libraries behave out of the box

  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/auto-resize@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/interact-outside@1.46.0
  - @zag-js/live-region@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/auto-resize@1.45.0
  - @zag-js/interact-outside@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0
  - @zag-js/live-region@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/auto-resize@1.44.0
  - @zag-js/interact-outside@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/utils@1.44.0
  - @zag-js/live-region@1.44.0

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
  - @zag-js/auto-resize@1.43.3
  - @zag-js/interact-outside@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/utils@1.43.3
  - @zag-js/live-region@1.43.3

## 1.43.2

### Patch Changes

- [`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix the `translations` prop requiring every `IntlTranslations`
  message. You can pass one key and the rest fall back to the defaults (fixes
  [#3287](https://github.com/chakra-ui/zag/issues/3287)).

  `@zag-js/types` now exports a `Partial` that allows `undefined` on optional keys, matching
  `exactOptionalPropertyTypes`.

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/interact-outside@1.43.2
  - @zag-js/auto-resize@1.43.2
  - @zag-js/anatomy@1.43.2
  - @zag-js/live-region@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`cc6cc84`](https://github.com/chakra-ui/zag/commit/cc6cc84cf29d64f878a636e897994e843031845c),
  [`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/auto-resize@1.43.1
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/interact-outside@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1
  - @zag-js/live-region@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies [[`7f7a6a4`](https://github.com/chakra-ui/zag/commit/7f7a6a40fdbe9494de4b9718179b25eb75857fca),
  [`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/auto-resize@1.43.0
  - @zag-js/dom-query@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/interact-outside@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0
  - @zag-js/live-region@1.43.0

## 1.42.0

### Patch Changes

- [#3194](https://github.com/chakra-ui/zag/pull/3194)
  [`81eb2e0`](https://github.com/chakra-ui/zag/commit/81eb2e00beb874a56fee1500beb904d3b0512d6d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix native form submit so `FormData` reflects the current tags
  ([#3193](https://github.com/chakra-ui/zag/issues/3193)).

  The hidden input kept its initial value after tags were added, removed, or cleared. With `defaultValue={["a"]}`,
  adding `"b"` and submitting sent `"a"` instead of `"a, b"`.

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/auto-resize@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/interact-outside@1.42.0
  - @zag-js/live-region@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/auto-resize@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/interact-outside@1.41.2
  - @zag-js/live-region@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/auto-resize@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/interact-outside@1.41.1
  - @zag-js/live-region@1.41.1

## 1.41.0

### Patch Changes

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/auto-resize@1.41.0
  - @zag-js/interact-outside@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0
  - @zag-js/live-region@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/auto-resize@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/interact-outside@1.40.0
  - @zag-js/live-region@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/auto-resize@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/interact-outside@1.39.1
  - @zag-js/live-region@1.39.1

## 1.39.0

### Minor Changes

- [`e352a49`](https://github.com/chakra-ui/zag/commit/e352a4938c6462c1cb7514a69df27f401e121da3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add `sanitizeValue` prop to transform tag values before adding.
  Defaults to `(v) => v.trim()`.

### Patch Changes

- [`e33abb5`](https://github.com/chakra-ui/zag/commit/e33abb5fb291c2d99fd59785e4fe7881e3fcf14b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Set `enterKeyHint` to `"done"` on the input element so mobile
  virtual keyboards show a "Done" button that triggers tag addition.
- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/auto-resize@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/interact-outside@1.39.0
  - @zag-js/live-region@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/auto-resize@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/interact-outside@1.38.2
  - @zag-js/live-region@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/auto-resize@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/interact-outside@1.38.1
  - @zag-js/live-region@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c),
  [`3007b2a`](https://github.com/chakra-ui/zag/commit/3007b2a7b37f56359a664f37724507dc240d80e0)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/interact-outside@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/auto-resize@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0
  - @zag-js/live-region@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/auto-resize@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/interact-outside@1.37.0
  - @zag-js/live-region@1.37.0

## 1.36.0

### Minor Changes

- [`29559da`](https://github.com/chakra-ui/zag/commit/29559da6920a7132c18e24f522c2045ddf2b41ab) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `allowDuplicates` prop to allow duplicate tags (fixes #78,
  #2928).

  When `allowDuplicates: true`, the same tag can be added multiple times. Previously, duplicates were always prevented
  internally, so `validate` returning `true` did not allow duplicate tags to be added.

  **Supported use cases:**
  - **Sentence builders** — Build phrases from repeatable tokens (e.g. `"Hello"`, `","`, `" "`, `"world"`). Tokens can
    appear multiple times with different separators per item.
  - **Repeatable tokens** — Predefined values that users may select multiple times (e.g. `"a"`, `"a"`, `"b"`).
  - **Validate-controlled behavior** — Use `validate` to control what gets added without implicit deduplication. When
    `validate` returns `true`, the tag is added as-is.

  ```js
  useMachine(tagsInput.machine, {
    allowDuplicates: true,
  })
  ```

### Patch Changes

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/auto-resize@1.36.0
  - @zag-js/interact-outside@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0
  - @zag-js/live-region@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/auto-resize@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/interact-outside@1.35.3
  - @zag-js/live-region@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/interact-outside@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/auto-resize@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/live-region@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/auto-resize@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/interact-outside@1.35.1
  - @zag-js/live-region@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/auto-resize@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/interact-outside@1.35.0
  - @zag-js/live-region@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/auto-resize@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/interact-outside@1.34.1
  - @zag-js/live-region@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/auto-resize@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/interact-outside@1.34.0
  - @zag-js/live-region@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/auto-resize@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1
  - @zag-js/interact-outside@1.33.1
  - @zag-js/live-region@1.33.1

## 1.33.0

### Minor Changes

- [`31126b6`](https://github.com/chakra-ui/zag/commit/31126b630524f45fdcfc5c4a16f884fb06aba2c7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `placeholder` prop that is applied to the input only when
  there are no tags

### Patch Changes

- Updated dependencies [[`5bd226d`](https://github.com/chakra-ui/zag/commit/5bd226d4f1aede9a43f4d63bc32d78ffbcc19c4c)]:
  - @zag-js/auto-resize@1.33.0
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/dom-query@1.33.0
  - @zag-js/interact-outside@1.33.0
  - @zag-js/live-region@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/auto-resize@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/dom-query@1.32.0
  - @zag-js/interact-outside@1.32.0
  - @zag-js/live-region@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/auto-resize@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/dom-query@1.31.1
  - @zag-js/interact-outside@1.31.1
  - @zag-js/live-region@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/auto-resize@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/dom-query@1.31.0
  - @zag-js/interact-outside@1.31.0
  - @zag-js/live-region@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/auto-resize@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/dom-query@1.30.0
  - @zag-js/interact-outside@1.30.0
  - @zag-js/live-region@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/auto-resize@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/dom-query@1.29.1
  - @zag-js/interact-outside@1.29.1
  - @zag-js/live-region@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/auto-resize@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/dom-query@1.29.0
  - @zag-js/interact-outside@1.29.0
  - @zag-js/live-region@1.29.0

## 1.28.0

### Patch Changes

- [`8e8a5e3`](https://github.com/chakra-ui/zag/commit/8e8a5e3868f41c44541b67fb994bf0732636d149) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where item delete trigger doesn't have `data-*` attached

- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/auto-resize@1.28.0
  - @zag-js/interact-outside@1.28.0
  - @zag-js/anatomy@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/utils@1.28.0
  - @zag-js/live-region@1.28.0

## 1.27.1

### Patch Changes

- [#2822](https://github.com/chakra-ui/zag/pull/2822)
  [`a372b95`](https://github.com/chakra-ui/zag/commit/a372b955911f78632665c7df86365414f64ac1f0) Thanks
  [@nelsonlaidev](https://github.com/nelsonlaidev)! - Export missing types

- Updated dependencies []:
  - @zag-js/anatomy@1.27.1
  - @zag-js/core@1.27.1
  - @zag-js/types@1.27.1
  - @zag-js/auto-resize@1.27.1
  - @zag-js/utils@1.27.1
  - @zag-js/dom-query@1.27.1
  - @zag-js/interact-outside@1.27.1
  - @zag-js/live-region@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/dom-query@1.27.0
  - @zag-js/interact-outside@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/auto-resize@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/types@1.27.0
  - @zag-js/live-region@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/auto-resize@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/dom-query@1.26.5
  - @zag-js/interact-outside@1.26.5
  - @zag-js/live-region@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/auto-resize@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/dom-query@1.26.4
  - @zag-js/interact-outside@1.26.4
  - @zag-js/live-region@1.26.4

## 1.26.3

### Patch Changes

- [`b91f66f`](https://github.com/chakra-ui/zag/commit/b91f66f79a85e72e8c5475d1d2bb9cedc1782e1d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where entering a custom tag with combobox integration
  required pressing `Enter` twice.

  The tags-input now correctly handles custom values when the combobox has no highlighted item (`aria-activedescendant`
  is empty), allowing the tag to be added on the first `Enter` press.

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/auto-resize@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/dom-query@1.26.3
  - @zag-js/interact-outside@1.26.3
  - @zag-js/live-region@1.26.3

## 1.26.2

### Patch Changes

- [`7c09d7f`](https://github.com/chakra-ui/zag/commit/7c09d7f1cd99f9ae3b09f6fcbe1c20f559b5fad4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `maxLength` doesn't apply to the edit input as
  well.

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/auto-resize@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/dom-query@1.26.2
  - @zag-js/interact-outside@1.26.2
  - @zag-js/live-region@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/auto-resize@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/dom-query@1.26.1
  - @zag-js/interact-outside@1.26.1
  - @zag-js/live-region@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/auto-resize@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/dom-query@1.26.0
  - @zag-js/interact-outside@1.26.0
  - @zag-js/live-region@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/auto-resize@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/dom-query@1.25.0
  - @zag-js/interact-outside@1.25.0
  - @zag-js/live-region@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/auto-resize@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dom-query@1.24.2
  - @zag-js/interact-outside@1.24.2
  - @zag-js/live-region@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/auto-resize@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/dom-query@1.24.1
  - @zag-js/interact-outside@1.24.1
  - @zag-js/live-region@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/auto-resize@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/interact-outside@1.24.0
  - @zag-js/live-region@1.24.0

## 1.23.0

### Patch Changes

- [#2697](https://github.com/chakra-ui/zag/pull/2697)
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a) Thanks
  [@nikparo](https://github.com/nikparo)! - Fix issue where `isActiveElement` checks don't consider the Shadow DOM.

- [#2673](https://github.com/chakra-ui/zag/pull/2673)
  [`a493193`](https://github.com/chakra-ui/zag/commit/a493193dd55524e14800bfc449ca137be7f633aa) Thanks
  [@julienbenac](https://github.com/julienbenac)! - Add `data-required` to label parts

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/auto-resize@1.23.0
  - @zag-js/interact-outside@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/utils@1.23.0
  - @zag-js/live-region@1.23.0

## 1.22.1

### Patch Changes

- [`7b2dc8e`](https://github.com/chakra-ui/zag/commit/7b2dc8ecde6d0e782fa022927e6c305049d7daa9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where highlighted item doesn't clear when tabbing out of
  the input to an external button within the `control` part.
- Updated dependencies []:
  - @zag-js/anatomy@1.22.1
  - @zag-js/core@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/auto-resize@1.22.1
  - @zag-js/utils@1.22.1
  - @zag-js/dom-query@1.22.1
  - @zag-js/interact-outside@1.22.1
  - @zag-js/live-region@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/auto-resize@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0
  - @zag-js/interact-outside@1.22.0
  - @zag-js/live-region@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/auto-resize@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/dom-query@1.21.9
  - @zag-js/interact-outside@1.21.9
  - @zag-js/live-region@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/auto-resize@1.21.8
  - @zag-js/interact-outside@1.21.8
  - @zag-js/anatomy@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/utils@1.21.8
  - @zag-js/live-region@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.7
  - @zag-js/core@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/auto-resize@1.21.7
  - @zag-js/utils@1.21.7
  - @zag-js/dom-query@1.21.7
  - @zag-js/interact-outside@1.21.7
  - @zag-js/live-region@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/auto-resize@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/dom-query@1.21.6
  - @zag-js/interact-outside@1.21.6
  - @zag-js/live-region@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/auto-resize@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/dom-query@1.21.5
  - @zag-js/interact-outside@1.21.5
  - @zag-js/live-region@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/auto-resize@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/dom-query@1.21.4
  - @zag-js/interact-outside@1.21.4
  - @zag-js/live-region@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/auto-resize@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/dom-query@1.21.3
  - @zag-js/interact-outside@1.21.3
  - @zag-js/live-region@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/auto-resize@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/dom-query@1.21.2
  - @zag-js/interact-outside@1.21.2
  - @zag-js/live-region@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/auto-resize@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/dom-query@1.21.1
  - @zag-js/interact-outside@1.21.1
  - @zag-js/live-region@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/auto-resize@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/dom-query@1.21.0
  - @zag-js/interact-outside@1.21.0
  - @zag-js/live-region@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/auto-resize@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/dom-query@1.20.1
  - @zag-js/interact-outside@1.20.1
  - @zag-js/live-region@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/auto-resize@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dom-query@1.20.0
  - @zag-js/interact-outside@1.20.0
  - @zag-js/live-region@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/auto-resize@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/dom-query@1.19.0
  - @zag-js/interact-outside@1.19.0
  - @zag-js/live-region@1.19.0

## 1.18.5

### Patch Changes

- [`59a7bfb`](https://github.com/chakra-ui/zag/commit/59a7bfb7215b4c9d13d11487f50ad852cd8347a9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue destructuring returned api could throw an ESLint
  `unbound-method` warning

- Updated dependencies []:
  - @zag-js/anatomy@1.18.5
  - @zag-js/core@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/auto-resize@1.18.5
  - @zag-js/utils@1.18.5
  - @zag-js/dom-query@1.18.5
  - @zag-js/interact-outside@1.18.5
  - @zag-js/live-region@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/auto-resize@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/dom-query@1.18.4
  - @zag-js/interact-outside@1.18.4
  - @zag-js/live-region@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/auto-resize@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/dom-query@1.18.3
  - @zag-js/interact-outside@1.18.3
  - @zag-js/live-region@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/interact-outside@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/auto-resize@1.18.2
  - @zag-js/dom-query@1.18.2
  - @zag-js/live-region@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/auto-resize@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/dom-query@1.18.1
  - @zag-js/interact-outside@1.18.1
  - @zag-js/live-region@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/auto-resize@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/dom-query@1.18.0
  - @zag-js/interact-outside@1.18.0
  - @zag-js/live-region@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/auto-resize@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/dom-query@1.17.4
  - @zag-js/interact-outside@1.17.4
  - @zag-js/live-region@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/auto-resize@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/dom-query@1.17.3
  - @zag-js/interact-outside@1.17.3
  - @zag-js/live-region@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/auto-resize@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/dom-query@1.17.2
  - @zag-js/interact-outside@1.17.2
  - @zag-js/live-region@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/auto-resize@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/dom-query@1.17.1
  - @zag-js/interact-outside@1.17.1
  - @zag-js/live-region@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/auto-resize@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/dom-query@1.17.0
  - @zag-js/interact-outside@1.17.0
  - @zag-js/live-region@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/auto-resize@1.16.0
  - @zag-js/interact-outside@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/utils@1.16.0
  - @zag-js/live-region@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/auto-resize@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/dom-query@1.15.7
  - @zag-js/interact-outside@1.15.7
  - @zag-js/live-region@1.15.7

## 1.15.6

### Patch Changes

- [`96adb68`](https://github.com/chakra-ui/zag/commit/96adb68ab9e07828ca4686461eaff487b4e899b0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure pointerdown or click event handlers only execute when the
  main button is clicked

- Updated dependencies []:
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/auto-resize@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/dom-query@1.15.6
  - @zag-js/interact-outside@1.15.6
  - @zag-js/live-region@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/auto-resize@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/dom-query@1.15.5
  - @zag-js/interact-outside@1.15.5
  - @zag-js/live-region@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/auto-resize@1.15.4
  - @zag-js/interact-outside@1.15.4
  - @zag-js/anatomy@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/utils@1.15.4
  - @zag-js/live-region@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.3
  - @zag-js/core@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/auto-resize@1.15.3
  - @zag-js/utils@1.15.3
  - @zag-js/dom-query@1.15.3
  - @zag-js/interact-outside@1.15.3
  - @zag-js/live-region@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/auto-resize@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/dom-query@1.15.2
  - @zag-js/interact-outside@1.15.2
  - @zag-js/live-region@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/auto-resize@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/dom-query@1.15.1
  - @zag-js/interact-outside@1.15.1
  - @zag-js/live-region@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/auto-resize@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/dom-query@1.15.0
  - @zag-js/interact-outside@1.15.0
  - @zag-js/live-region@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/auto-resize@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/dom-query@1.14.0
  - @zag-js/interact-outside@1.14.0
  - @zag-js/live-region@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/auto-resize@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/dom-query@1.13.1
  - @zag-js/interact-outside@1.13.1
  - @zag-js/live-region@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/auto-resize@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/dom-query@1.13.0
  - @zag-js/interact-outside@1.13.0
  - @zag-js/live-region@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/auto-resize@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/dom-query@1.12.4
  - @zag-js/interact-outside@1.12.4
  - @zag-js/live-region@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/auto-resize@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/dom-query@1.12.3
  - @zag-js/interact-outside@1.12.3
  - @zag-js/live-region@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/auto-resize@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/dom-query@1.12.2
  - @zag-js/interact-outside@1.12.2
  - @zag-js/live-region@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/auto-resize@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/dom-query@1.12.1
  - @zag-js/interact-outside@1.12.1
  - @zag-js/live-region@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/auto-resize@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/dom-query@1.12.0
  - @zag-js/interact-outside@1.12.0
  - @zag-js/live-region@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/auto-resize@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/dom-query@1.11.0
  - @zag-js/interact-outside@1.11.0
  - @zag-js/live-region@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/auto-resize@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/dom-query@1.10.0
  - @zag-js/interact-outside@1.10.0
  - @zag-js/live-region@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/auto-resize@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/dom-query@1.9.3
  - @zag-js/interact-outside@1.9.3
  - @zag-js/live-region@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/auto-resize@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/dom-query@1.9.2
  - @zag-js/interact-outside@1.9.2
  - @zag-js/live-region@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/auto-resize@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/dom-query@1.9.1
  - @zag-js/interact-outside@1.9.1
  - @zag-js/live-region@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/auto-resize@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/dom-query@1.9.0
  - @zag-js/interact-outside@1.9.0
  - @zag-js/live-region@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/auto-resize@1.8.2
  - @zag-js/interact-outside@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/utils@1.8.2
  - @zag-js/live-region@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/auto-resize@1.8.1
  - @zag-js/interact-outside@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/utils@1.8.1
  - @zag-js/live-region@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb),
  [`860a36d`](https://github.com/chakra-ui/zag/commit/860a36df9122aa892138e2439af2398c01e07442)]:
  - @zag-js/core@1.8.0
  - @zag-js/interact-outside@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/auto-resize@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0
  - @zag-js/live-region@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/auto-resize@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/dom-query@1.7.0
  - @zag-js/interact-outside@1.7.0
  - @zag-js/live-region@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/auto-resize@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/dom-query@1.6.2
  - @zag-js/interact-outside@1.6.2
  - @zag-js/live-region@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/auto-resize@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/dom-query@1.6.1
  - @zag-js/interact-outside@1.6.1
  - @zag-js/live-region@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/auto-resize@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/dom-query@1.6.0
  - @zag-js/interact-outside@1.6.0
  - @zag-js/live-region@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/auto-resize@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/dom-query@1.5.0
  - @zag-js/interact-outside@1.5.0
  - @zag-js/live-region@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/auto-resize@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/dom-query@1.4.2
  - @zag-js/interact-outside@1.4.2
  - @zag-js/live-region@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/auto-resize@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/dom-query@1.4.1
  - @zag-js/interact-outside@1.4.1
  - @zag-js/live-region@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/auto-resize@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/dom-query@1.4.0
  - @zag-js/interact-outside@1.4.0
  - @zag-js/live-region@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/interact-outside@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/auto-resize@1.3.3
  - @zag-js/dom-query@1.3.3
  - @zag-js/live-region@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/auto-resize@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/dom-query@1.3.2
  - @zag-js/interact-outside@1.3.2
  - @zag-js/live-region@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [[`7cee298`](https://github.com/chakra-ui/zag/commit/7cee298686750d8d6b697323f210b45a6cb5839a)]:
  - @zag-js/auto-resize@1.3.1
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/dom-query@1.3.1
  - @zag-js/interact-outside@1.3.1
  - @zag-js/live-region@1.3.1

## 1.3.0

### Patch Changes

- [`01566a1`](https://github.com/chakra-ui/zag/commit/01566a171ef426410b29b881fe1014bd26c2f86f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where machines that hold complex objects

- Updated dependencies []:
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/auto-resize@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dom-query@1.3.0
  - @zag-js/interact-outside@1.3.0
  - @zag-js/live-region@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/auto-resize@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/dom-query@1.2.1
  - @zag-js/interact-outside@1.2.1
  - @zag-js/live-region@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/auto-resize@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/dom-query@1.2.0
  - @zag-js/interact-outside@1.2.0
  - @zag-js/live-region@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/auto-resize@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/dom-query@1.1.0
  - @zag-js/interact-outside@1.1.0
  - @zag-js/live-region@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/auto-resize@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/dom-query@1.0.2
  - @zag-js/interact-outside@1.0.2
  - @zag-js/live-region@1.0.2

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
  - @zag-js/auto-resize@1.0.1
  - @zag-js/utils@1.0.1
  - @zag-js/dom-query@1.0.1
  - @zag-js/interact-outside@1.0.1
  - @zag-js/live-region@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/auto-resize@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/dom-query@1.0.0
  - @zag-js/interact-outside@1.0.0
  - @zag-js/live-region@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/auto-resize@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2
  - @zag-js/interact-outside@0.82.2
  - @zag-js/live-region@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/auto-resize@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/dom-query@0.82.1
  - @zag-js/interact-outside@0.82.1
  - @zag-js/live-region@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/auto-resize@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/dom-query@0.82.0
  - @zag-js/interact-outside@0.82.0
  - @zag-js/live-region@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/auto-resize@0.81.2
  - @zag-js/interact-outside@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/utils@0.81.2
  - @zag-js/live-region@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/auto-resize@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/dom-query@0.81.1
  - @zag-js/form-utils@0.81.1
  - @zag-js/interact-outside@0.81.1
  - @zag-js/live-region@0.81.1

## 0.81.0

### Patch Changes

- [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor and streamline packages

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0
  - @zag-js/interact-outside@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/auto-resize@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/utils@0.81.0
  - @zag-js/form-utils@0.81.0
  - @zag-js/live-region@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/auto-resize@0.80.0
  - @zag-js/dom-event@0.80.0
  - @zag-js/interact-outside@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/utils@0.80.0
  - @zag-js/form-utils@0.80.0
  - @zag-js/live-region@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies [[`f73edb3`](https://github.com/chakra-ui/zag/commit/f73edb38edc263e9e162110bdab39110888837fc)]:
  - @zag-js/interact-outside@0.79.3
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/auto-resize@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/dom-event@0.79.3
  - @zag-js/dom-query@0.79.3
  - @zag-js/form-utils@0.79.3
  - @zag-js/live-region@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/interact-outside@0.79.2
  - @zag-js/dom-query@0.79.2
  - @zag-js/auto-resize@0.79.2
  - @zag-js/dom-event@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/utils@0.79.2
  - @zag-js/form-utils@0.79.2
  - @zag-js/live-region@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/auto-resize@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/dom-event@0.79.1
  - @zag-js/dom-query@0.79.1
  - @zag-js/form-utils@0.79.1
  - @zag-js/interact-outside@0.79.1
  - @zag-js/live-region@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/auto-resize@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/dom-event@0.79.0
  - @zag-js/dom-query@0.79.0
  - @zag-js/form-utils@0.79.0
  - @zag-js/interact-outside@0.79.0
  - @zag-js/live-region@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/auto-resize@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/dom-event@0.78.3
  - @zag-js/dom-query@0.78.3
  - @zag-js/form-utils@0.78.3
  - @zag-js/interact-outside@0.78.3
  - @zag-js/live-region@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/auto-resize@0.78.2
  - @zag-js/dom-event@0.78.2
  - @zag-js/interact-outside@0.78.2
  - @zag-js/anatomy@0.78.2
  - @zag-js/core@0.78.2
  - @zag-js/types@0.78.2
  - @zag-js/utils@0.78.2
  - @zag-js/form-utils@0.78.2
  - @zag-js/live-region@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.1
  - @zag-js/core@0.78.1
  - @zag-js/types@0.78.1
  - @zag-js/auto-resize@0.78.1
  - @zag-js/utils@0.78.1
  - @zag-js/dom-event@0.78.1
  - @zag-js/dom-query@0.78.1
  - @zag-js/form-utils@0.78.1
  - @zag-js/interact-outside@0.78.1
  - @zag-js/live-region@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/auto-resize@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/dom-event@0.78.0
  - @zag-js/dom-query@0.78.0
  - @zag-js/form-utils@0.78.0
  - @zag-js/interact-outside@0.78.0
  - @zag-js/live-region@0.78.0

## 0.77.1

### Patch Changes

- [`aba6af0`](https://github.com/chakra-ui/zag/commit/aba6af08c4371afe49dc8397e8bc7b5f46444e95) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where delete behavior is inconsistent between states.

- Updated dependencies [[`75be963`](https://github.com/chakra-ui/zag/commit/75be9630851f64cce365b178c8200eeec7829605)]:
  - @zag-js/auto-resize@0.77.1
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/dom-event@0.77.1
  - @zag-js/dom-query@0.77.1
  - @zag-js/form-utils@0.77.1
  - @zag-js/interact-outside@0.77.1
  - @zag-js/live-region@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
  - @zag-js/auto-resize@0.77.0
  - @zag-js/dom-event@0.77.0
  - @zag-js/interact-outside@0.77.0
  - @zag-js/core@0.77.0
  - @zag-js/anatomy@0.77.0
  - @zag-js/types@0.77.0
  - @zag-js/form-utils@0.77.0
  - @zag-js/live-region@0.77.0

## 0.76.0

### Patch Changes

- [`bd45a73`](https://github.com/chakra-ui/zag/commit/bd45a73076475d2b75fd1b60bc48a9a754925d19) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `api.addValue(...)` doesn't work in tags input

- Updated dependencies []:
  - @zag-js/anatomy@0.76.0
  - @zag-js/core@0.76.0
  - @zag-js/types@0.76.0
  - @zag-js/auto-resize@0.76.0
  - @zag-js/utils@0.76.0
  - @zag-js/dom-event@0.76.0
  - @zag-js/dom-query@0.76.0
  - @zag-js/form-utils@0.76.0
  - @zag-js/interact-outside@0.76.0
  - @zag-js/live-region@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies [[`253603b`](https://github.com/chakra-ui/zag/commit/253603b41960d914d7abb196f1b81ce44f824dff)]:
  - @zag-js/auto-resize@0.75.0
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/dom-event@0.75.0
  - @zag-js/dom-query@0.75.0
  - @zag-js/form-utils@0.75.0
  - @zag-js/interact-outside@0.75.0
  - @zag-js/live-region@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/auto-resize@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/dom-event@0.74.2
  - @zag-js/dom-query@0.74.2
  - @zag-js/form-utils@0.74.2
  - @zag-js/interact-outside@0.74.2
  - @zag-js/live-region@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/auto-resize@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dom-event@0.74.1
  - @zag-js/dom-query@0.74.1
  - @zag-js/form-utils@0.74.1
  - @zag-js/interact-outside@0.74.1
  - @zag-js/live-region@0.74.1

## 0.74.0

### Patch Changes

- [`309ec9e`](https://github.com/chakra-ui/zag/commit/309ec9edd00ac1f5d5a6b92a0f607a975d708559) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where tags input doesn't navigate tags after removing
  with the delete key

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/auto-resize@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/dom-event@0.74.0
  - @zag-js/dom-query@0.74.0
  - @zag-js/form-utils@0.74.0
  - @zag-js/interact-outside@0.74.0
  - @zag-js/live-region@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/auto-resize@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/dom-event@0.73.1
  - @zag-js/dom-query@0.73.1
  - @zag-js/form-utils@0.73.1
  - @zag-js/interact-outside@0.73.1
  - @zag-js/live-region@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies [[`5854894`](https://github.com/chakra-ui/zag/commit/5854894bfd970b773da25f4793f10d9ffef5b14b)]:
  - @zag-js/interact-outside@0.73.0
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/auto-resize@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/dom-event@0.73.0
  - @zag-js/dom-query@0.73.0
  - @zag-js/form-utils@0.73.0
  - @zag-js/live-region@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/auto-resize@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/dom-event@0.72.0
  - @zag-js/dom-query@0.72.0
  - @zag-js/form-utils@0.72.0
  - @zag-js/interact-outside@0.72.0
  - @zag-js/live-region@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/anatomy@0.71.0
  - @zag-js/types@0.71.0
  - @zag-js/auto-resize@0.71.0
  - @zag-js/utils@0.71.0
  - @zag-js/dom-event@0.71.0
  - @zag-js/dom-query@0.71.0
  - @zag-js/form-utils@0.71.0
  - @zag-js/interact-outside@0.71.0
  - @zag-js/live-region@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/auto-resize@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/dom-event@0.70.0
  - @zag-js/dom-query@0.70.0
  - @zag-js/form-utils@0.70.0
  - @zag-js/interact-outside@0.70.0
  - @zag-js/live-region@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-event@0.69.0
  - @zag-js/dom-query@0.69.0
  - @zag-js/interact-outside@0.69.0
  - @zag-js/auto-resize@0.69.0
  - @zag-js/anatomy@0.69.0
  - @zag-js/core@0.69.0
  - @zag-js/types@0.69.0
  - @zag-js/utils@0.69.0
  - @zag-js/form-utils@0.69.0
  - @zag-js/live-region@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.1
  - @zag-js/core@0.68.1
  - @zag-js/types@0.68.1
  - @zag-js/auto-resize@0.68.1
  - @zag-js/utils@0.68.1
  - @zag-js/dom-event@0.68.1
  - @zag-js/dom-query@0.68.1
  - @zag-js/form-utils@0.68.1
  - @zag-js/interact-outside@0.68.1
  - @zag-js/live-region@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/auto-resize@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/dom-event@0.68.0
  - @zag-js/dom-query@0.68.0
  - @zag-js/form-utils@0.68.0
  - @zag-js/interact-outside@0.68.0
  - @zag-js/live-region@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/auto-resize@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dom-event@0.67.0
  - @zag-js/dom-query@0.67.0
  - @zag-js/form-utils@0.67.0
  - @zag-js/interact-outside@0.67.0
  - @zag-js/live-region@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/auto-resize@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/dom-event@0.66.1
  - @zag-js/dom-query@0.66.1
  - @zag-js/form-utils@0.66.1
  - @zag-js/interact-outside@0.66.1
  - @zag-js/live-region@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies [[`611ab97`](https://github.com/chakra-ui/zag/commit/611ab978e0b27bf68c118a39cf39faec7cd7a333)]:
  - @zag-js/interact-outside@0.66.0
  - @zag-js/anatomy@0.66.0
  - @zag-js/core@0.66.0
  - @zag-js/types@0.66.0
  - @zag-js/auto-resize@0.66.0
  - @zag-js/utils@0.66.0
  - @zag-js/dom-event@0.66.0
  - @zag-js/dom-query@0.66.0
  - @zag-js/form-utils@0.66.0
  - @zag-js/live-region@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.1
  - @zag-js/core@0.65.1
  - @zag-js/types@0.65.1
  - @zag-js/auto-resize@0.65.1
  - @zag-js/utils@0.65.1
  - @zag-js/dom-event@0.65.1
  - @zag-js/dom-query@0.65.1
  - @zag-js/form-utils@0.65.1
  - @zag-js/interact-outside@0.65.1
  - @zag-js/live-region@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/auto-resize@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/dom-event@0.65.0
  - @zag-js/dom-query@0.65.0
  - @zag-js/form-utils@0.65.0
  - @zag-js/interact-outside@0.65.0
  - @zag-js/live-region@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/auto-resize@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/dom-event@0.64.0
  - @zag-js/dom-query@0.64.0
  - @zag-js/form-utils@0.64.0
  - @zag-js/interact-outside@0.64.0
  - @zag-js/live-region@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/auto-resize@0.63.0
  - @zag-js/dom-event@0.63.0
  - @zag-js/interact-outside@0.63.0
  - @zag-js/anatomy@0.63.0
  - @zag-js/core@0.63.0
  - @zag-js/types@0.63.0
  - @zag-js/utils@0.63.0
  - @zag-js/form-utils@0.63.0
  - @zag-js/live-region@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/anatomy@0.62.1
  - @zag-js/types@0.62.1
  - @zag-js/auto-resize@0.62.1
  - @zag-js/utils@0.62.1
  - @zag-js/dom-event@0.62.1
  - @zag-js/dom-query@0.62.1
  - @zag-js/form-utils@0.62.1
  - @zag-js/interact-outside@0.62.1
  - @zag-js/live-region@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/auto-resize@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/dom-event@0.62.0
  - @zag-js/dom-query@0.62.0
  - @zag-js/form-utils@0.62.0
  - @zag-js/interact-outside@0.62.0
  - @zag-js/live-region@0.62.0

## 0.61.1

### Patch Changes

- [`960c5d0`](https://github.com/chakra-ui/zag/commit/960c5d08cbc24522bc7de3598698a92763efb112) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where tag input does not allow for repeat pasting and
  undo

- [`32741ab`](https://github.com/chakra-ui/zag/commit/32741abf6a55aae063899e6374e3190df67f70ca) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where deleting a pasted value completely disables
  pasting
  - Ensure values set in the machine are always unique, discarding duplicates
- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/auto-resize@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/dom-event@0.61.1
  - @zag-js/dom-query@0.61.1
  - @zag-js/form-utils@0.61.1
  - @zag-js/interact-outside@0.61.1
  - @zag-js/live-region@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/auto-resize@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/dom-event@0.61.0
  - @zag-js/dom-query@0.61.0
  - @zag-js/form-utils@0.61.0
  - @zag-js/interact-outside@0.61.0
  - @zag-js/live-region@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/auto-resize@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/dom-event@0.60.0
  - @zag-js/dom-query@0.60.0
  - @zag-js/form-utils@0.60.0
  - @zag-js/interact-outside@0.60.0
  - @zag-js/live-region@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/auto-resize@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/dom-event@0.59.0
  - @zag-js/dom-query@0.59.0
  - @zag-js/form-utils@0.59.0
  - @zag-js/interact-outside@0.59.0
  - @zag-js/live-region@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/auto-resize@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/dom-event@0.58.3
  - @zag-js/dom-query@0.58.3
  - @zag-js/form-utils@0.58.3
  - @zag-js/interact-outside@0.58.3
  - @zag-js/live-region@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/auto-resize@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/dom-event@0.58.2
  - @zag-js/dom-query@0.58.2
  - @zag-js/form-utils@0.58.2
  - @zag-js/interact-outside@0.58.2
  - @zag-js/live-region@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/auto-resize@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/dom-event@0.58.1
  - @zag-js/dom-query@0.58.1
  - @zag-js/form-utils@0.58.1
  - @zag-js/interact-outside@0.58.1
  - @zag-js/live-region@0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/auto-resize@0.58.0
  - @zag-js/dom-event@0.58.0
  - @zag-js/interact-outside@0.58.0
  - @zag-js/anatomy@0.58.0
  - @zag-js/core@0.58.0
  - @zag-js/types@0.58.0
  - @zag-js/utils@0.58.0
  - @zag-js/form-utils@0.58.0
  - @zag-js/live-region@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies [[`5c1ff93`](https://github.com/chakra-ui/zag/commit/5c1ff93c2039d81f9ae7b321701bd52163c26867)]:
  - @zag-js/interact-outside@0.57.0
  - @zag-js/anatomy@0.57.0
  - @zag-js/core@0.57.0
  - @zag-js/types@0.57.0
  - @zag-js/auto-resize@0.57.0
  - @zag-js/utils@0.57.0
  - @zag-js/dom-event@0.57.0
  - @zag-js/dom-query@0.57.0
  - @zag-js/form-utils@0.57.0
  - @zag-js/live-region@0.57.0

## 0.56.1

### Patch Changes

- [`09189fb`](https://github.com/chakra-ui/zag/commit/09189fbdc9a885ec4dfab46be1ce7263c74c5e29) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure consistent handling of `readOnly` and `disabled` context
  properties

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/auto-resize@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/dom-event@0.56.1
  - @zag-js/dom-query@0.56.1
  - @zag-js/form-utils@0.56.1
  - @zag-js/interact-outside@0.56.1
  - @zag-js/live-region@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/auto-resize@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/dom-event@0.56.0
  - @zag-js/dom-query@0.56.0
  - @zag-js/form-utils@0.56.0
  - @zag-js/interact-outside@0.56.0
  - @zag-js/live-region@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/auto-resize@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/dom-event@0.55.0
  - @zag-js/dom-query@0.55.0
  - @zag-js/form-utils@0.55.0
  - @zag-js/interact-outside@0.55.0
  - @zag-js/live-region@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/auto-resize@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/dom-event@0.54.0
  - @zag-js/dom-query@0.54.0
  - @zag-js/form-utils@0.54.0
  - @zag-js/interact-outside@0.54.0
  - @zag-js/live-region@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/auto-resize@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/dom-event@0.53.0
  - @zag-js/dom-query@0.53.0
  - @zag-js/form-utils@0.53.0
  - @zag-js/interact-outside@0.53.0
  - @zag-js/live-region@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/auto-resize@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/dom-event@0.52.0
  - @zag-js/dom-query@0.52.0
  - @zag-js/form-utils@0.52.0
  - @zag-js/interact-outside@0.52.0
  - @zag-js/live-region@0.52.0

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
  - @zag-js/interact-outside@0.51.2
  - @zag-js/auto-resize@0.51.2
  - @zag-js/anatomy@0.51.2
  - @zag-js/types@0.51.2
  - @zag-js/utils@0.51.2
  - @zag-js/form-utils@0.51.2
  - @zag-js/live-region@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.1
  - @zag-js/core@0.51.1
  - @zag-js/types@0.51.1
  - @zag-js/auto-resize@0.51.1
  - @zag-js/utils@0.51.1
  - @zag-js/dom-event@0.51.1
  - @zag-js/dom-query@0.51.1
  - @zag-js/form-utils@0.51.1
  - @zag-js/interact-outside@0.51.1
  - @zag-js/live-region@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/auto-resize@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/dom-event@0.51.0
  - @zag-js/dom-query@0.51.0
  - @zag-js/form-utils@0.51.0
  - @zag-js/interact-outside@0.51.0
  - @zag-js/live-region@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/auto-resize@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/dom-event@0.50.0
  - @zag-js/dom-query@0.50.0
  - @zag-js/form-utils@0.50.0
  - @zag-js/interact-outside@0.50.0
  - @zag-js/live-region@0.50.0

## 0.49.0

### Patch Changes

- [`a110001`](https://github.com/chakra-ui/zag/commit/a110001fa422a71d879f3390308fff3f338d94cf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where editing a tag and clearing it's value leaves an
  empty tag. Now, empty tags will be deleted.
  - Fix issue where deleting a tag with pointer and navigating with keyboard doesn't work

- [`dfc85a4`](https://github.com/chakra-ui/zag/commit/dfc85a43337ca854ae37ecf9bdd6c6be99db8922) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Export ValidateArgs from TagsInput

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/auto-resize@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/dom-event@0.49.0
  - @zag-js/dom-query@0.49.0
  - @zag-js/form-utils@0.49.0
  - @zag-js/interact-outside@0.49.0
  - @zag-js/live-region@0.49.0

## 0.48.0

### Minor Changes

- [#1431](https://github.com/chakra-ui/zag/pull/1431)
  [`80b97a9`](https://github.com/chakra-ui/zag/commit/80b97a907382f0cece781abeae2a462f9bfba686) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Rename `allowTagEdit` to `editable`
  - Add `onInputValueChange` to machine context

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/auto-resize@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/dom-event@0.48.0
  - @zag-js/dom-query@0.48.0
  - @zag-js/form-utils@0.48.0
  - @zag-js/interact-outside@0.48.0
  - @zag-js/live-region@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/auto-resize@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/dom-event@0.47.0
  - @zag-js/dom-query@0.47.0
  - @zag-js/form-utils@0.47.0
  - @zag-js/interact-outside@0.47.0
  - @zag-js/live-region@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/auto-resize@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/dom-event@0.46.0
  - @zag-js/dom-query@0.46.0
  - @zag-js/form-utils@0.46.0
  - @zag-js/interact-outside@0.46.0
  - @zag-js/live-region@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/auto-resize@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/dom-event@0.45.0
  - @zag-js/dom-query@0.45.0
  - @zag-js/form-utils@0.45.0
  - @zag-js/interact-outside@0.45.0
  - @zag-js/live-region@0.45.0

## 0.44.0

### Minor Changes

- [`22218fe`](https://github.com/chakra-ui/zag/commit/22218fe724bf55c4ac5b41127c86c27095da1ff7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Support RegExp in delimiter

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/auto-resize@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/dom-event@0.44.0
  - @zag-js/dom-query@0.44.0
  - @zag-js/form-utils@0.44.0
  - @zag-js/interact-outside@0.44.0
  - @zag-js/live-region@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/auto-resize@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/dom-event@0.43.0
  - @zag-js/dom-query@0.43.0
  - @zag-js/form-utils@0.43.0
  - @zag-js/interact-outside@0.43.0
  - @zag-js/live-region@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies [[`6122eee`](https://github.com/chakra-ui/zag/commit/6122eee55632899cbaa3cb5505625a25df57f7ce)]:
  - @zag-js/dom-event@0.42.0
  - @zag-js/interact-outside@0.42.0
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/auto-resize@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0
  - @zag-js/form-utils@0.42.0
  - @zag-js/live-region@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [[`e47d60d`](https://github.com/chakra-ui/zag/commit/e47d60d2d9357eb24331d12f330d46e2f545f45d)]:
  - @zag-js/interact-outside@0.41.0
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/auto-resize@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-event@0.41.0
  - @zag-js/dom-query@0.41.0
  - @zag-js/form-utils@0.41.0
  - @zag-js/live-region@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/auto-resize@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/dom-event@0.40.0
  - @zag-js/dom-query@0.40.0
  - @zag-js/form-utils@0.40.0
  - @zag-js/interact-outside@0.40.0
  - @zag-js/live-region@0.40.0

## 0.39.0

### Patch Changes

- [`409caad`](https://github.com/chakra-ui/zag/commit/409caad0332e8893ed3cf9f44c9bc21aa3308e74) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where setting `addOnPaste` to `false` and pasting text
  prevents subsequent tags from being added

- Updated dependencies []:
  - @zag-js/anatomy@0.39.0
  - @zag-js/core@0.39.0
  - @zag-js/types@0.39.0
  - @zag-js/auto-resize@0.39.0
  - @zag-js/utils@0.39.0
  - @zag-js/dom-event@0.39.0
  - @zag-js/dom-query@0.39.0
  - @zag-js/form-utils@0.39.0
  - @zag-js/interact-outside@0.39.0
  - @zag-js/live-region@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.1
  - @zag-js/core@0.38.1
  - @zag-js/types@0.38.1
  - @zag-js/auto-resize@0.38.1
  - @zag-js/utils@0.38.1
  - @zag-js/dom-event@0.38.1
  - @zag-js/dom-query@0.38.1
  - @zag-js/form-utils@0.38.1
  - @zag-js/interact-outside@0.38.1
  - @zag-js/live-region@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.0
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0
  - @zag-js/auto-resize@0.38.0
  - @zag-js/utils@0.38.0
  - @zag-js/dom-event@0.38.0
  - @zag-js/dom-query@0.38.0
  - @zag-js/form-utils@0.38.0
  - @zag-js/interact-outside@0.38.0
  - @zag-js/live-region@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.3
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3
  - @zag-js/auto-resize@0.37.3
  - @zag-js/utils@0.37.3
  - @zag-js/dom-event@0.37.3
  - @zag-js/dom-query@0.37.3
  - @zag-js/form-utils@0.37.3
  - @zag-js/interact-outside@0.37.3
  - @zag-js/live-region@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.2
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2
  - @zag-js/auto-resize@0.37.2
  - @zag-js/utils@0.37.2
  - @zag-js/dom-event@0.37.2
  - @zag-js/dom-query@0.37.2
  - @zag-js/form-utils@0.37.2
  - @zag-js/interact-outside@0.37.2
  - @zag-js/live-region@0.37.2

## 0.37.1

### Patch Changes

- [`d9d5263`](https://github.com/chakra-ui/zag/commit/d9d52636fbd3a731a4764b865ac82afd4f163baf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `splitProps` function to improve DX of creating custom
  components on top of Zag.js

- Updated dependencies []:
  - @zag-js/anatomy@0.37.1
  - @zag-js/core@0.37.1
  - @zag-js/types@0.37.1
  - @zag-js/auto-resize@0.37.1
  - @zag-js/utils@0.37.1
  - @zag-js/dom-event@0.37.1
  - @zag-js/dom-query@0.37.1
  - @zag-js/form-utils@0.37.1
  - @zag-js/interact-outside@0.37.1
  - @zag-js/live-region@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/dom-event@0.37.0
  - @zag-js/interact-outside@0.37.0
  - @zag-js/anatomy@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/auto-resize@0.37.0
  - @zag-js/utils@0.37.0
  - @zag-js/dom-query@0.37.0
  - @zag-js/form-utils@0.37.0
  - @zag-js/live-region@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.3
  - @zag-js/core@0.36.3
  - @zag-js/types@0.36.3
  - @zag-js/auto-resize@0.36.3
  - @zag-js/utils@0.36.3
  - @zag-js/dom-event@0.36.3
  - @zag-js/dom-query@0.36.3
  - @zag-js/form-utils@0.36.3
  - @zag-js/interact-outside@0.36.3
  - @zag-js/live-region@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.2
  - @zag-js/core@0.36.2
  - @zag-js/types@0.36.2
  - @zag-js/auto-resize@0.36.2
  - @zag-js/utils@0.36.2
  - @zag-js/dom-event@0.36.2
  - @zag-js/dom-query@0.36.2
  - @zag-js/form-utils@0.36.2
  - @zag-js/interact-outside@0.36.2
  - @zag-js/live-region@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.1
  - @zag-js/core@0.36.1
  - @zag-js/types@0.36.1
  - @zag-js/auto-resize@0.36.1
  - @zag-js/utils@0.36.1
  - @zag-js/dom-event@0.36.1
  - @zag-js/dom-query@0.36.1
  - @zag-js/form-utils@0.36.1
  - @zag-js/interact-outside@0.36.1
  - @zag-js/live-region@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies [[`0535ae2`](https://github.com/chakra-ui/zag/commit/0535ae2f836c2a270132f6bb4e3f518d9198c33d)]:
  - @zag-js/interact-outside@0.36.0
  - @zag-js/anatomy@0.36.0
  - @zag-js/core@0.36.0
  - @zag-js/types@0.36.0
  - @zag-js/auto-resize@0.36.0
  - @zag-js/utils@0.36.0
  - @zag-js/dom-event@0.36.0
  - @zag-js/dom-query@0.36.0
  - @zag-js/form-utils@0.36.0
  - @zag-js/live-region@0.36.0

## 0.35.0

### Patch Changes

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36)]:
  - @zag-js/core@0.35.0
  - @zag-js/anatomy@0.35.0
  - @zag-js/types@0.35.0
  - @zag-js/auto-resize@0.35.0
  - @zag-js/utils@0.35.0
  - @zag-js/dom-event@0.35.0
  - @zag-js/dom-query@0.35.0
  - @zag-js/form-utils@0.35.0
  - @zag-js/interact-outside@0.35.0
  - @zag-js/live-region@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.34.0
  - @zag-js/core@0.34.0
  - @zag-js/types@0.34.0
  - @zag-js/auto-resize@0.34.0
  - @zag-js/utils@0.34.0
  - @zag-js/dom-event@0.34.0
  - @zag-js/dom-query@0.34.0
  - @zag-js/form-utils@0.34.0
  - @zag-js/interact-outside@0.34.0
  - @zag-js/live-region@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.33.2
  - @zag-js/core@0.33.2
  - @zag-js/types@0.33.2
  - @zag-js/auto-resize@0.33.2
  - @zag-js/utils@0.33.2
  - @zag-js/dom-event@0.33.2
  - @zag-js/dom-query@0.33.2
  - @zag-js/form-utils@0.33.2
  - @zag-js/interact-outside@0.33.2
  - @zag-js/live-region@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.33.1
  - @zag-js/anatomy@0.33.1
  - @zag-js/types@0.33.1
  - @zag-js/auto-resize@0.33.1
  - @zag-js/utils@0.33.1
  - @zag-js/dom-event@0.33.1
  - @zag-js/dom-query@0.33.1
  - @zag-js/form-utils@0.33.1
  - @zag-js/interact-outside@0.33.1
  - @zag-js/live-region@0.33.1

## 0.33.0

### Minor Changes

- [`436e8da`](https://github.com/chakra-ui/zag/commit/436e8daa420639294294de0866829c304ac7b34a) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Improve `TagsInput` component design by introducing a new
  `item-preview` part. See the diff below for more details.

  ```diff
  <div {...api.rootProps}>
    {api.value.map((value, index) => (
  -    <span key={index}>
  +    <span key={index} {...api.getItemProps({ index, value })}>
  -     <div {...api.getItemProps({ index, value })}>
  +     <div {...api.getItemPreviewProps({ index, value })}>
          <span>{value} </span>
          <button {...api.getItemDeleteTriggerProps({ index, value })}>&#x2715;</button>
        </div>
        <input {...api.getItemInputProps({ index, value })} />
      </span>
    ))}
    <input placeholder="Add tag..." {...api.inputProps} />
  </div>
  ```

### Patch Changes

- Updated dependencies [[`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511)]:
  - @zag-js/core@0.33.0
  - @zag-js/anatomy@0.33.0
  - @zag-js/types@0.33.0
  - @zag-js/auto-resize@0.33.0
  - @zag-js/utils@0.33.0
  - @zag-js/dom-event@0.33.0
  - @zag-js/dom-query@0.33.0
  - @zag-js/form-utils@0.33.0
  - @zag-js/interact-outside@0.33.0
  - @zag-js/live-region@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.1
  - @zag-js/core@0.32.1
  - @zag-js/types@0.32.1
  - @zag-js/auto-resize@0.32.1
  - @zag-js/utils@0.32.1
  - @zag-js/dom-event@0.32.1
  - @zag-js/dom-query@0.32.1
  - @zag-js/form-utils@0.32.1
  - @zag-js/interact-outside@0.32.1
  - @zag-js/live-region@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.0
  - @zag-js/core@0.32.0
  - @zag-js/types@0.32.0
  - @zag-js/auto-resize@0.32.0
  - @zag-js/utils@0.32.0
  - @zag-js/dom-event@0.32.0
  - @zag-js/dom-query@0.32.0
  - @zag-js/form-utils@0.32.0
  - @zag-js/interact-outside@0.32.0
  - @zag-js/live-region@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.31.1
  - @zag-js/core@0.31.1
  - @zag-js/types@0.31.1
  - @zag-js/auto-resize@0.31.1
  - @zag-js/utils@0.31.1
  - @zag-js/dom-event@0.31.1
  - @zag-js/dom-query@0.31.1
  - @zag-js/form-utils@0.31.1
  - @zag-js/interact-outside@0.31.1
  - @zag-js/live-region@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.31.0
  - @zag-js/core@0.31.0
  - @zag-js/types@0.31.0
  - @zag-js/auto-resize@0.31.0
  - @zag-js/utils@0.31.0
  - @zag-js/dom-event@0.31.0
  - @zag-js/dom-query@0.31.0
  - @zag-js/form-utils@0.31.0
  - @zag-js/interact-outside@0.31.0
  - @zag-js/live-region@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.30.0
  - @zag-js/core@0.30.0
  - @zag-js/types@0.30.0
  - @zag-js/auto-resize@0.30.0
  - @zag-js/utils@0.30.0
  - @zag-js/dom-event@0.30.0
  - @zag-js/dom-query@0.30.0
  - @zag-js/form-utils@0.30.0
  - @zag-js/interact-outside@0.30.0
  - @zag-js/live-region@0.30.0

## 0.29.0

### Minor Changes

- [`b34c87f3`](https://github.com/chakra-ui/zag/commit/b34c87f30dd2803fa42551eac135b712814d661c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose more internal for better DX when building component
  libraries.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.29.0
  - @zag-js/core@0.29.0
  - @zag-js/types@0.29.0
  - @zag-js/auto-resize@0.29.0
  - @zag-js/utils@0.29.0
  - @zag-js/dom-event@0.29.0
  - @zag-js/dom-query@0.29.0
  - @zag-js/form-utils@0.29.0
  - @zag-js/interact-outside@0.29.0
  - @zag-js/live-region@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.28.1
  - @zag-js/core@0.28.1
  - @zag-js/types@0.28.1
  - @zag-js/auto-resize@0.28.1
  - @zag-js/utils@0.28.1
  - @zag-js/dom-event@0.28.1
  - @zag-js/dom-query@0.28.1
  - @zag-js/form-utils@0.28.1
  - @zag-js/interact-outside@0.28.1
  - @zag-js/live-region@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies [[`e433b3ee`](https://github.com/chakra-ui/zag/commit/e433b3ee5b49a1099b8be2df99a4a5056fc1ecfd)]:
  - @zag-js/utils@0.28.0
  - @zag-js/core@0.28.0
  - @zag-js/interact-outside@0.28.0
  - @zag-js/anatomy@0.28.0
  - @zag-js/types@0.28.0
  - @zag-js/auto-resize@0.28.0
  - @zag-js/dom-event@0.28.0
  - @zag-js/dom-query@0.28.0
  - @zag-js/form-utils@0.28.0
  - @zag-js/live-region@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.27.1
  - @zag-js/core@0.27.1
  - @zag-js/types@0.27.1
  - @zag-js/auto-resize@0.27.1
  - @zag-js/utils@0.27.1
  - @zag-js/dom-event@0.27.1
  - @zag-js/dom-query@0.27.1
  - @zag-js/form-utils@0.27.1
  - @zag-js/interact-outside@0.27.1
  - @zag-js/live-region@0.27.1

## 0.27.0

### Patch Changes

- Updated dependencies [[`152b0a78`](https://github.com/chakra-ui/zag/commit/152b0a78b6ba18442f38164ce90789bc243f6e00)]:
  - @zag-js/core@0.27.0
  - @zag-js/anatomy@0.27.0
  - @zag-js/types@0.27.0
  - @zag-js/auto-resize@0.27.0
  - @zag-js/utils@0.27.0
  - @zag-js/dom-event@0.27.0
  - @zag-js/dom-query@0.27.0
  - @zag-js/form-utils@0.27.0
  - @zag-js/interact-outside@0.27.0
  - @zag-js/live-region@0.27.0

## 0.26.0

### Patch Changes

- [`041a9e00`](https://github.com/chakra-ui/zag/commit/041a9e00e503ce62a198db45ea7b757de7c39263) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `dir` attribute was not applied to all element
  parts

- Updated dependencies []:
  - @zag-js/anatomy@0.26.0
  - @zag-js/core@0.26.0
  - @zag-js/types@0.26.0
  - @zag-js/auto-resize@0.26.0
  - @zag-js/utils@0.26.0
  - @zag-js/dom-event@0.26.0
  - @zag-js/dom-query@0.26.0
  - @zag-js/form-utils@0.26.0
  - @zag-js/interact-outside@0.26.0
  - @zag-js/live-region@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.25.0
  - @zag-js/core@0.25.0
  - @zag-js/types@0.25.0
  - @zag-js/auto-resize@0.25.0
  - @zag-js/utils@0.25.0
  - @zag-js/dom-event@0.25.0
  - @zag-js/dom-query@0.25.0
  - @zag-js/form-utils@0.25.0
  - @zag-js/interact-outside@0.25.0
  - @zag-js/live-region@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.24.0
  - @zag-js/core@0.24.0
  - @zag-js/types@0.24.0
  - @zag-js/auto-resize@0.24.0
  - @zag-js/utils@0.24.0
  - @zag-js/dom-event@0.24.0
  - @zag-js/dom-query@0.24.0
  - @zag-js/form-utils@0.24.0
  - @zag-js/interact-outside@0.24.0
  - @zag-js/live-region@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.23.0
  - @zag-js/core@0.23.0
  - @zag-js/types@0.23.0
  - @zag-js/auto-resize@0.23.0
  - @zag-js/utils@0.23.0
  - @zag-js/dom-event@0.23.0
  - @zag-js/dom-query@0.23.0
  - @zag-js/form-utils@0.23.0
  - @zag-js/interact-outside@0.23.0
  - @zag-js/live-region@0.23.0

## 0.22.0

### Patch Changes

- [`1bb4e09b`](https://github.com/chakra-ui/zag/commit/1bb4e09b51df47b81fa90a31f3da62a528f985a2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose missing types

- Updated dependencies []:
  - @zag-js/anatomy@0.22.0
  - @zag-js/core@0.22.0
  - @zag-js/types@0.22.0
  - @zag-js/auto-resize@0.22.0
  - @zag-js/utils@0.22.0
  - @zag-js/dom-event@0.22.0
  - @zag-js/dom-query@0.22.0
  - @zag-js/form-utils@0.22.0
  - @zag-js/interact-outside@0.22.0
  - @zag-js/live-region@0.22.0

## 0.21.0

### Minor Changes

- [#882](https://github.com/chakra-ui/zag/pull/882)
  [`fd71ad98`](https://github.com/chakra-ui/zag/commit/fd71ad98660fce3dd06c6dc2fa01e913ae7c3992) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Refactor component anatomy to use consistent naming convention
  across all machines.
  - **Accordion**
    - `getTriggerProps` => `getItemTriggerProps`
    - `getContentProps` => `getItemContentProps`

  - **Radio**
    - `getRadioProps` => `getItemProps`
    - `getRadioControlProps` => `getItemControlProps`
    - `getRadioLabelProps` => `getItemTextProps`
    - `getRatingState` => `getItemState`
    - `getRatingProps` => `getItemProps`

  - **TagsInput**
    - `getTagProps` => `getItemProps`
    - `getTagDeleteTriggerProps` => `getItemDeleteTriggerProps`
    - `getTagInputProps` => `getItemInputProps`

  - **Toggle Group**
    - `getToggleProps` => `getItemProps`
  - **ToggleGroup**: Allow deselecting item when `multiple` is `false`.
  - Add indicator part to some components for ease of styling. Added `AccordionItemIndicator`, `SelectIndicator`,
    `MenuIndicator`, `PopoverIndicator`

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.21.0
  - @zag-js/core@0.21.0
  - @zag-js/types@0.21.0
  - @zag-js/auto-resize@0.21.0
  - @zag-js/utils@0.21.0
  - @zag-js/dom-event@0.21.0
  - @zag-js/dom-query@0.21.0
  - @zag-js/form-utils@0.21.0
  - @zag-js/interact-outside@0.21.0
  - @zag-js/live-region@0.21.0

## 0.20.0

### Minor Changes

- [#862](https://github.com/chakra-ui/zag/pull/862)
  [`9a3a82f0`](https://github.com/chakra-ui/zag/commit/9a3a82f0b3738beda59c313fafd51360e6b0322f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - BREAKING: Unify all callbacks to follow a consistent naming
  convention

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

- Updated dependencies [[`9a3a82f0`](https://github.com/chakra-ui/zag/commit/9a3a82f0b3738beda59c313fafd51360e6b0322f),
  [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85)]:
  - @zag-js/types@0.20.0
  - @zag-js/anatomy@0.20.0
  - @zag-js/core@0.20.0
  - @zag-js/auto-resize@0.20.0
  - @zag-js/utils@0.20.0
  - @zag-js/dom-event@0.20.0
  - @zag-js/dom-query@0.20.0
  - @zag-js/form-utils@0.20.0
  - @zag-js/interact-outside@0.20.0
  - @zag-js/live-region@0.20.0

## 0.19.1

### Patch Changes

- [`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where change callbacks could be executed excessively
  when no value changed.

- Updated dependencies [[`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016),
  [`3f0b6a19`](https://github.com/chakra-ui/zag/commit/3f0b6a19dcf9779846efb2bc093235299301bbdb)]:
  - @zag-js/utils@0.19.1
  - @zag-js/core@0.19.1
  - @zag-js/interact-outside@0.19.1
  - @zag-js/anatomy@0.19.1
  - @zag-js/types@0.19.1
  - @zag-js/auto-resize@0.19.1
  - @zag-js/dom-event@0.19.1
  - @zag-js/dom-query@0.19.1
  - @zag-js/form-utils@0.19.1
  - @zag-js/live-region@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies [[`4c578aab`](https://github.com/chakra-ui/zag/commit/4c578aab2d330405077bb790e884f968b6b5703f)]:
  - @zag-js/form-utils@0.19.0
  - @zag-js/anatomy@0.19.0
  - @zag-js/core@0.19.0
  - @zag-js/types@0.19.0
  - @zag-js/auto-resize@0.19.0
  - @zag-js/utils@0.19.0
  - @zag-js/dom-event@0.19.0
  - @zag-js/dom-query@0.19.0
  - @zag-js/interact-outside@0.19.0
  - @zag-js/live-region@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [[`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa)]:
  - @zag-js/utils@0.18.0
  - @zag-js/core@0.18.0
  - @zag-js/interact-outside@0.18.0
  - @zag-js/anatomy@0.18.0
  - @zag-js/types@0.18.0
  - @zag-js/auto-resize@0.18.0
  - @zag-js/dom-event@0.18.0
  - @zag-js/dom-query@0.18.0
  - @zag-js/form-utils@0.18.0
  - @zag-js/live-region@0.18.0

## 0.17.0

### Minor Changes

- [#789](https://github.com/chakra-ui/zag/pull/789)
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Rename `onHighlight` to `onFocusChange`
  - Remove `onTagUpdate`, use `onChange` instead

- [#789](https://github.com/chakra-ui/zag/pull/789)
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor machine event handling and rename `PublicApi` to `Api`

### Patch Changes

- [#805](https://github.com/chakra-ui/zag/pull/805)
  [`a698f23a`](https://github.com/chakra-ui/zag/commit/a698f23a608726b5415b8e90524aacb28401205b) Thanks
  [@orionmiz](https://github.com/orionmiz)! - Ignore key during composition in `onKeyDown` event

- [#807](https://github.com/chakra-ui/zag/pull/807)
  [`82d1ab7b`](https://github.com/chakra-ui/zag/commit/82d1ab7b61d75fa6d7678e60af53b84c5d93e74b) Thanks
  [@srflp](https://github.com/srflp)! - Re-enable the input after removing `disabled` attribute from the parent fieldset

- Updated dependencies [[`82d1ab7b`](https://github.com/chakra-ui/zag/commit/82d1ab7b61d75fa6d7678e60af53b84c5d93e74b),
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82)]:
  - @zag-js/form-utils@0.17.0
  - @zag-js/dom-query@0.17.0
  - @zag-js/auto-resize@0.17.0
  - @zag-js/interact-outside@0.17.0
  - @zag-js/dom-event@0.17.0
  - @zag-js/anatomy@0.17.0
  - @zag-js/core@0.17.0
  - @zag-js/types@0.17.0
  - @zag-js/utils@0.17.0
  - @zag-js/live-region@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.16.0
  - @zag-js/core@0.16.0
  - @zag-js/types@0.16.0
  - @zag-js/auto-resize@0.16.0
  - @zag-js/utils@0.16.0
  - @zag-js/dom-event@0.16.0
  - @zag-js/dom-query@0.16.0
  - @zag-js/form-utils@0.16.0
  - @zag-js/interact-outside@0.16.0
  - @zag-js/live-region@0.16.0

## 0.15.0

### Minor Changes

- [`4be63ee4`](https://github.com/chakra-ui/zag/commit/4be63ee426b33944ab6a093772536c5aaed78f3e) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Machines no longer export hiddenInput as part of their anatomy API

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.15.0
  - @zag-js/core@0.15.0
  - @zag-js/types@0.15.0
  - @zag-js/auto-resize@0.15.0
  - @zag-js/utils@0.15.0
  - @zag-js/dom-event@0.15.0
  - @zag-js/dom-query@0.15.0
  - @zag-js/form-utils@0.15.0
  - @zag-js/interact-outside@0.15.0
  - @zag-js/live-region@0.15.0

## 0.14.0

### Minor Changes

- [`fbe6f586`](https://github.com/chakra-ui/zag/commit/fbe6f58622241fa7fa6a93dfd7d2cea842f31cb3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Forward outside interaction event handlers
  (`onPointerdownOutside`, `onFocusOutside` and `onInteractOutside`) in relevant machines.

  This can be useful to allow interacting on certain elements outside the content element of the machine, like browser
  extensions.

  > Affected machines, `combobox`, `editable`, `menu`, `select`, `tags-input`.

### Patch Changes

- Updated dependencies [[`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030),
  [`f6442bea`](https://github.com/chakra-ui/zag/commit/f6442bea8568e0d4af0e6a4825b0f687cc511eb8)]:
  - @zag-js/dom-query@0.14.0
  - @zag-js/interact-outside@0.14.0
  - @zag-js/auto-resize@0.14.0
  - @zag-js/dom-event@0.14.0
  - @zag-js/anatomy@0.14.0
  - @zag-js/core@0.14.0
  - @zag-js/types@0.14.0
  - @zag-js/utils@0.14.0
  - @zag-js/form-utils@0.14.0
  - @zag-js/live-region@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [[`4a2d8b77`](https://github.com/chakra-ui/zag/commit/4a2d8b77d1e71ad6b6c10134bc4186db6e6c0414)]:
  - @zag-js/core@0.13.0
  - @zag-js/anatomy@0.13.0
  - @zag-js/types@0.13.0
  - @zag-js/auto-resize@0.13.0
  - @zag-js/utils@0.13.0
  - @zag-js/dom-event@0.13.0
  - @zag-js/dom-query@0.13.0
  - @zag-js/form-utils@0.13.0
  - @zag-js/interact-outside@0.13.0
  - @zag-js/live-region@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.12.0
  - @zag-js/core@0.12.0
  - @zag-js/types@0.12.0
  - @zag-js/auto-resize@0.12.0
  - @zag-js/utils@0.12.0
  - @zag-js/dom-event@0.12.0
  - @zag-js/dom-query@0.12.0
  - @zag-js/form-utils@0.12.0
  - @zag-js/interact-outside@0.12.0
  - @zag-js/live-region@0.12.0

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.2
  - @zag-js/core@0.11.2
  - @zag-js/types@0.11.2
  - @zag-js/auto-resize@0.11.2
  - @zag-js/utils@0.11.2
  - @zag-js/dom-event@0.11.2
  - @zag-js/dom-query@0.11.2
  - @zag-js/form-utils@0.11.2
  - @zag-js/interact-outside@0.11.2
  - @zag-js/live-region@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.1
  - @zag-js/core@0.11.1
  - @zag-js/types@0.11.1
  - @zag-js/auto-resize@0.11.1
  - @zag-js/utils@0.11.1
  - @zag-js/dom-event@0.11.1
  - @zag-js/dom-query@0.11.1
  - @zag-js/form-utils@0.11.1
  - @zag-js/interact-outside@0.11.1
  - @zag-js/live-region@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/interact-outside@0.11.0
  - @zag-js/auto-resize@0.11.0
  - @zag-js/live-region@0.11.0
  - @zag-js/form-utils@0.11.0
  - @zag-js/dom-event@0.11.0
  - @zag-js/dom-query@0.11.0
  - @zag-js/utils@0.11.0
  - @zag-js/anatomy@0.11.0
  - @zag-js/types@0.11.0
  - @zag-js/core@0.11.0

## 0.10.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.5
  - @zag-js/core@0.10.5
  - @zag-js/types@0.10.5
  - @zag-js/auto-resize@0.10.5
  - @zag-js/utils@0.10.5
  - @zag-js/dom-event@0.10.5
  - @zag-js/dom-query@0.10.5
  - @zag-js/form-utils@0.10.5
  - @zag-js/interact-outside@0.10.5
  - @zag-js/live-region@0.10.5

## 0.10.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.4
  - @zag-js/core@0.10.4
  - @zag-js/types@0.10.4
  - @zag-js/auto-resize@0.10.4
  - @zag-js/utils@0.10.4
  - @zag-js/dom-event@0.10.4
  - @zag-js/dom-query@0.10.4
  - @zag-js/form-utils@0.10.4
  - @zag-js/interact-outside@0.10.4
  - @zag-js/live-region@0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- Updated dependencies [[`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7),
  [`775f11c9`](https://github.com/chakra-ui/zag/commit/775f11c96759197fcbad14b5b8a0fbde095efc55)]:
  - @zag-js/anatomy@0.10.3
  - @zag-js/core@0.10.3
  - @zag-js/types@0.10.3
  - @zag-js/auto-resize@0.10.3
  - @zag-js/utils@0.10.3
  - @zag-js/dom-event@0.10.3
  - @zag-js/dom-query@0.10.3
  - @zag-js/form-utils@0.10.3
  - @zag-js/interact-outside@0.10.3
  - @zag-js/live-region@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.2
  - @zag-js/core@0.10.2
  - @zag-js/types@0.10.2
  - @zag-js/auto-resize@0.10.2
  - @zag-js/utils@0.10.2
  - @zag-js/dom-event@0.10.2
  - @zag-js/dom-query@0.10.2
  - @zag-js/form-utils@0.10.2
  - @zag-js/interact-outside@0.10.2
  - @zag-js/live-region@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.1
  - @zag-js/core@0.10.1
  - @zag-js/types@0.10.1
  - @zag-js/auto-resize@0.10.1
  - @zag-js/utils@0.10.1
  - @zag-js/dom-event@0.10.1
  - @zag-js/dom-query@0.10.1
  - @zag-js/form-utils@0.10.1
  - @zag-js/interact-outside@0.10.1
  - @zag-js/live-region@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [[`dbc13547`](https://github.com/chakra-ui/zag/commit/dbc13547deeef869640f637f3c0affab8fb82c17),
  [`e8ac03ef`](https://github.com/chakra-ui/zag/commit/e8ac03ef4b820773a5875db861735e2aac8f29da),
  [`d2838286`](https://github.com/chakra-ui/zag/commit/d2838286fc13acae3f0818653d5feee982703f23),
  [`2a1fb4a0`](https://github.com/chakra-ui/zag/commit/2a1fb4a0740e6ad8e2902265e14597f087007675),
  [`a30258e8`](https://github.com/chakra-ui/zag/commit/a30258e8137bfba5811471919e463b79039848b6)]:
  - @zag-js/dom-event@0.10.0
  - @zag-js/dom-query@0.10.0
  - @zag-js/anatomy@0.10.0
  - @zag-js/types@0.10.0
  - @zag-js/interact-outside@0.10.0
  - @zag-js/auto-resize@0.10.0
  - @zag-js/core@0.10.0
  - @zag-js/utils@0.10.0
  - @zag-js/form-utils@0.10.0
  - @zag-js/live-region@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies [[`280015e3`](https://github.com/chakra-ui/zag/commit/280015e36539f23731cba09a28e1371d5760b8b4)]:
  - @zag-js/dom-event@0.9.2
  - @zag-js/interact-outside@0.9.2
  - @zag-js/anatomy@0.9.2
  - @zag-js/core@0.9.2
  - @zag-js/types@0.9.2
  - @zag-js/auto-resize@0.9.2
  - @zag-js/utils@0.9.2
  - @zag-js/dom-query@0.9.2
  - @zag-js/form-utils@0.9.2
  - @zag-js/live-region@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/anatomy@0.9.1
  - @zag-js/core@0.9.1
  - @zag-js/types@0.9.1
  - @zag-js/auto-resize@0.9.1
  - @zag-js/utils@0.9.1
  - @zag-js/dom-event@0.9.1
  - @zag-js/dom-query@0.9.1
  - @zag-js/form-utils@0.9.1
  - @zag-js/interact-outside@0.9.1
  - @zag-js/live-region@0.9.1

## 0.9.0

### Patch Changes

- Updated dependencies [[`6274ed5e`](https://github.com/chakra-ui/zag/commit/6274ed5e460400ef7038d2b3b6c1f0ce679ca649)]:
  - @zag-js/anatomy@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [[`fb4fb42d`](https://github.com/chakra-ui/zag/commit/fb4fb42d8aacc5844945dd7b1bd27b94c978ca4e)]:
  - @zag-js/interact-outside@0.8.0
  - @zag-js/dom-event@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [[`413cdf18`](https://github.com/chakra-ui/zag/commit/413cdf180f718469c9c8b879a43aa4501d1ae59c)]:
  - @zag-js/core@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [[`657df96e`](https://github.com/chakra-ui/zag/commit/657df96e0fbc59dcab8d06eb90105519d32b527f)]:
  - @zag-js/dom-event@0.6.0
  - @zag-js/interact-outside@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [[`ec07ff35`](https://github.com/chakra-ui/zag/commit/ec07ff3590916ebcb4450b64207370ee2af9d3d1),
  [`54377b1c`](https://github.com/chakra-ui/zag/commit/54377b1c4ed85deb06453a00648b7c2c1f0c72df)]:
  - @zag-js/core@0.5.0
  - @zag-js/types@0.5.0
  - @zag-js/dom-event@0.5.0
  - @zag-js/interact-outside@0.5.0

## 0.4.1

### Patch Changes

- Updated dependencies [[`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0)]:
  - @zag-js/utils@0.3.4
  - @zag-js/core@0.2.12
  - @zag-js/interact-outside@0.2.6

## 0.4.0

### Minor Changes

- [#553](https://github.com/chakra-ui/zag/pull/553)
  [`3ed0e554`](https://github.com/chakra-ui/zag/commit/3ed0e554a2a5f12bfdcf746eff6055b77b24c604) Thanks
  [@visualjerk](https://github.com/visualjerk)! - Add `onInteractOutside` hook to context.

  This can be used to prevent loosing focus when composing with other components.

  Example usage:

  ```ts
  {
    onInteractOutside(event) {
      // Prevent loosing focus when interacting with related popup
      if (popupElement.contains(event.target)) {
        event.preventDefault()
      }
    }
  }
  ```

### Patch Changes

- Updated dependencies [[`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2),
  [`1dcbc349`](https://github.com/chakra-ui/zag/commit/1dcbc349a2e8b27cda21e136de2d4feb5dd797bb)]:
  - @zag-js/core@0.2.11
  - @zag-js/interact-outside@0.2.5

## 0.3.14

### Patch Changes

- [`81ac845c`](https://github.com/chakra-ui/zag/commit/81ac845c013d045060814918709a7fe920b1967d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix event name mismatch in clear trigger event name

- Updated dependencies [[`1446d88b`](https://github.com/chakra-ui/zag/commit/1446d88bff3848f2a2ec0a793ee83281cda966e8),
  [`f55fc3a0`](https://github.com/chakra-ui/zag/commit/f55fc3a01ab7b95ac29caf41eaeac4033b00e1be)]:
  - @zag-js/dom-query@0.1.4
  - @zag-js/interact-outside@0.2.4
  - @zag-js/auto-resize@0.2.4

## 0.3.13

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

- Updated dependencies [[`58078617`](https://github.com/chakra-ui/zag/commit/58078617637c22756497cb6e1d90618586e55687),
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99)]:
  - @zag-js/interact-outside@0.2.3
  - @zag-js/auto-resize@0.2.3
  - @zag-js/live-region@0.2.3
  - @zag-js/form-utils@0.2.5
  - @zag-js/dom-event@0.0.1
  - @zag-js/dom-query@0.1.3
  - @zag-js/core@0.2.10

## 0.3.12

### Patch Changes

- Updated dependencies [[`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c)]:
  - @zag-js/core@0.2.9

## 0.3.11

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.2.8

## 0.3.10

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

- Updated dependencies [[`f7bb988a`](https://github.com/chakra-ui/zag/commit/f7bb988aaeda6c6caebe95823f4cd44baa0d5e78),
  [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7),
  [`fef822b9`](https://github.com/chakra-ui/zag/commit/fef822b91a4a9dbfc3c1e8f88a89727a3231326a)]:
  - @zag-js/core@0.2.7
  - @zag-js/anatomy@0.1.4
  - @zag-js/types@0.3.4
  - @zag-js/auto-resize@0.2.2
  - @zag-js/interact-outside@0.2.2
  - @zag-js/live-region@0.2.2

## 0.3.9

### Patch Changes

- Updated dependencies [[`80de0b7c`](https://github.com/chakra-ui/zag/commit/80de0b7c7f888a254a3e1fec2da5338e235bc699)]:
  - @zag-js/core@0.2.6

## 0.3.8

### Patch Changes

- Updated dependencies [[`c1f609df`](https://github.com/chakra-ui/zag/commit/c1f609dfabbc31c296ebdc1e89480313130f832b),
  [`c7e85e20`](https://github.com/chakra-ui/zag/commit/c7e85e20d4d08b56852768becf2fc5f7f4275dcc)]:
  - @zag-js/types@0.3.3
  - @zag-js/core@0.2.5
  - @zag-js/auto-resize@0.2.1
  - @zag-js/interact-outside@0.2.1
  - @zag-js/live-region@0.2.1

## 0.3.7

### Patch Changes

- [#462](https://github.com/chakra-ui/zag/pull/462)
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update packages to use explicit `exports` field in `package.json`

- Updated dependencies [[`4c98f016`](https://github.com/chakra-ui/zag/commit/4c98f016ae3d48b1b74f4dc8c302ef9a1c664260),
  [`ec776276`](https://github.com/chakra-ui/zag/commit/ec77627603f310ca34a659bc250cdcf819a17b91),
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822),
  [`5799fcb5`](https://github.com/chakra-ui/zag/commit/5799fcb520a7956dc7ef1a9bc7aaa8dff85fa592)]:
  - @zag-js/core@0.2.4
  - @zag-js/anatomy@0.1.3
  - @zag-js/types@0.3.2
  - @zag-js/auto-resize@0.2.1
  - @zag-js/interact-outside@0.2.1
  - @zag-js/live-region@0.2.1

## 0.3.6

### Patch Changes

- Updated dependencies [[`5bd24f02`](https://github.com/chakra-ui/zag/commit/5bd24f02fcab355f7df8a2d5cea3b155155380f8)]:
  - @zag-js/anatomy@0.1.2

## 0.3.5

### Patch Changes

- Updated dependencies [[`9d936614`](https://github.com/chakra-ui/zag/commit/9d93661439f10a550c154e9f290905d32e8f509b)]:
  - @zag-js/core@0.2.3

## 0.3.4

### Patch Changes

- [#416](https://github.com/chakra-ui/zag/pull/416)
  [`5e0e0ff5`](https://github.com/chakra-ui/zag/commit/5e0e0ff57c15c173bbf5f38e4e0dac117b47739b) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Describe the anatomy of a machine and use it to generate data-scope
  and data-part

- Updated dependencies [[`5e0e0ff5`](https://github.com/chakra-ui/zag/commit/5e0e0ff57c15c173bbf5f38e4e0dac117b47739b)]:
  - @zag-js/anatomy@0.1.1

## 0.3.3

### Patch Changes

- [#400](https://github.com/chakra-ui/zag/pull/400)
  [`29f24231`](https://github.com/chakra-ui/zag/commit/29f242317df9fff2af04b83b618f6577cbdbb713) Thanks
  [@anubra266](https://github.com/anubra266)! - Add support for `form` attribute

- [`985d9b26`](https://github.com/chakra-ui/zag/commit/985d9b26a9db7e585ff504bbaa88de6835cf3fd0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure consistent API naming for `readonly` by renaming it to
  `readOnly`

- [#398](https://github.com/chakra-ui/zag/pull/398)
  [`5706d503`](https://github.com/chakra-ui/zag/commit/5706d5036db101ec7fd6dcb9a9065461aad0225c) Thanks
  [@anubra266](https://github.com/anubra266)! - Refactor machine to simplify form-utils approach

## 0.3.2

### Patch Changes

- [#390](https://github.com/chakra-ui/zag/pull/390)
  [`e328b306`](https://github.com/chakra-ui/zag/commit/e328b306bf06d151fff4907a7e8e1160f07af855) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove support for internal `hookSync` property.

- Updated dependencies [[`44feef0b`](https://github.com/chakra-ui/zag/commit/44feef0bdf312e27d6faf1aa8ab0ecff0281108c),
  [`810e7d85`](https://github.com/chakra-ui/zag/commit/810e7d85274a26e0fe76dbdb2829fd7ab7f982a6),
  [`e328b306`](https://github.com/chakra-ui/zag/commit/e328b306bf06d151fff4907a7e8e1160f07af855),
  [`65976dd5`](https://github.com/chakra-ui/zag/commit/65976dd51902b1c4a4460cd196467156a705a999)]:
  - @zag-js/core@0.2.2
  - @zag-js/types@0.3.1
  - @zag-js/auto-resize@0.2.0
  - @zag-js/interact-outside@0.2.0
  - @zag-js/live-region@0.2.0

## 0.3.1

### Patch Changes

- [#381](https://github.com/chakra-ui/zag/pull/381)
  [`21775db5`](https://github.com/chakra-ui/zag/commit/21775db5ac318b095f603e7030ec7645e104f663) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Omit undefined values passed in machine's context

- Updated dependencies [[`4aa6955f`](https://github.com/chakra-ui/zag/commit/4aa6955fab7ff6fee8545dcf491576640c69c64e)]:
  - @zag-js/core@0.2.1
  - @zag-js/interact-outside@0.2.0

## 0.3.0

### Minor Changes

- [#375](https://github.com/chakra-ui/zag/pull/375)
  [`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca) Thanks
  [@darrylblake](https://github.com/darrylblake)! - Ensures code is transpiled with `es2019` target for environments
  that don't support `es2020` and up, i.e. Cypress.

### Patch Changes

- [#339](https://github.com/chakra-ui/zag/pull/339)
  [`ffe380b3`](https://github.com/chakra-ui/zag/commit/ffe380b3a888714abcbd6166b55db06bfb1728a5) Thanks
  [@anubra266](https://github.com/anubra266)! - Make `tags input` compononet uncontrolled

- Updated dependencies [[`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca)]:
  - @zag-js/core@0.2.0
  - @zag-js/types@0.3.0
  - @zag-js/auto-resize@0.2.0
  - @zag-js/interact-outside@0.2.0
  - @zag-js/live-region@0.2.0

## 0.2.9

### Patch Changes

- [#334](https://github.com/chakra-ui/zag/pull/334)
  [`f81422e8`](https://github.com/chakra-ui/zag/commit/f81422e8bd6845cb2778eb4106a24a1f9ce1685a) Thanks
  [@anubra266](https://github.com/anubra266)! - Renamed `messages` to `translations`

- [`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force new release

- Updated dependencies [[`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7)]:
  - @zag-js/core@0.1.12
  - @zag-js/types@0.2.7
  - @zag-js/auto-resize@0.1.4
  - @zag-js/interact-outside@0.1.6
  - @zag-js/live-region@0.1.4

## 0.2.8

### Patch Changes

- [#325](https://github.com/chakra-ui/zag/pull/325)
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch packages to use ESM and `type=module`

- Updated dependencies [[`61c11646`](https://github.com/chakra-ui/zag/commit/61c116467c1758bdda7efe1f27d4ed26e7d44624),
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538)]:
  - @zag-js/core@0.1.11
  - @zag-js/types@0.2.6
  - @zag-js/auto-resize@0.1.3
  - @zag-js/interact-outside@0.1.5
  - @zag-js/live-region@0.1.3

## 0.2.7

### Patch Changes

- [#310](https://github.com/chakra-ui/zag/pull/310)
  [`a220e93b`](https://github.com/chakra-ui/zag/commit/a220e93b04ab9ddfc9dc08bab7e60d4117f4043f) Thanks
  [@anubra266](https://github.com/anubra266)! - Fix tags input on android

## 0.2.6

### Patch Changes

- [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump all packages

- Updated dependencies [[`ce97956c`](https://github.com/chakra-ui/zag/commit/ce97956c0586ce842f7b082dd71cc6d68909ad58),
  [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d)]:
  - @zag-js/core@0.1.10
  - @zag-js/types@0.2.5
  - @zag-js/auto-resize@0.1.2
  - @zag-js/interact-outside@0.1.4
  - @zag-js/live-region@0.1.2

## 0.2.5

### Patch Changes

- [#257](https://github.com/chakra-ui/zag/pull/257)
  [`60ea4059`](https://github.com/chakra-ui/zag/commit/60ea4059c6f21e65b087247f7b09ba0d556804a7) Thanks
  [@anubra266](https://github.com/anubra266)! - Add fieldset disabled tracker

- Updated dependencies [[`1d30333e`](https://github.com/chakra-ui/zag/commit/1d30333e0d3011707950adab26878cde9ed1c242)]:
  - @zag-js/types@0.2.4
  - @zag-js/auto-resize@0.1.1
  - @zag-js/interact-outside@0.1.3
  - @zag-js/live-region@0.1.1

## 0.2.4

### Patch Changes

- [#239](https://github.com/chakra-ui/zag/pull/239)
  [`42ae5afa`](https://github.com/chakra-ui/zag/commit/42ae5afab386fe898fe7ab8beeac3d29859047f8) Thanks
  [@anubra266](https://github.com/anubra266)! - Fixed issue where input tried to edit a non existent tag after all tags
  are deleted.

* [#248](https://github.com/chakra-ui/zag/pull/248)
  [`7d178325`](https://github.com/chakra-ui/zag/commit/7d178325d529b3d2a52691d70ecf438b5dfe8146) Thanks
  [@anubra266](https://github.com/anubra266)! - move `initialValue` to private context

- [#247](https://github.com/chakra-ui/zag/pull/247)
  [`b3c768cd`](https://github.com/chakra-ui/zag/commit/b3c768cd8605c8964acc966d29075e1f845ee0ff) Thanks
  [@anubra266](https://github.com/anubra266)! - Refactor form utilitities into new package

- Updated dependencies []:
  - @zag-js/auto-resize@0.1.1
  - @zag-js/interact-outside@0.1.3
  - @zag-js/live-region@0.1.1

## 0.2.3

### Patch Changes

- [`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Trigger new version due to changes in build chain

- Updated dependencies [[`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf)]:
  - @zag-js/core@0.1.9
  - @zag-js/types@0.2.3
  - @zag-js/auto-resize@0.1.1
  - @zag-js/interact-outside@0.1.3
  - @zag-js/live-region@0.1.1

## 0.2.2

### Patch Changes

- [`248a6a03`](https://github.com/chakra-ui/zag/commit/248a6a03d88cedb1f24b6b6cb4ac96444595878f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor live region to own package

* [`0288c362`](https://github.com/chakra-ui/zag/commit/0288c36265fedb9aa77f52817d068bc6ad5723ce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to use interact outside instead of validate blur

- [#202](https://github.com/chakra-ui/zag/pull/202)
  [`ef8a7386`](https://github.com/chakra-ui/zag/commit/ef8a7386ccf4de3431c785b310670da105788597) Thanks
  [@anubra266](https://github.com/anubra266)! - Refactor machine dom to use `getById`

* [#191](https://github.com/chakra-ui/zag/pull/191)
  [`66cb9c99`](https://github.com/chakra-ui/zag/commit/66cb9c998662fd049590d51cfdcd79f03e2f582b) Thanks
  [@anubra266](https://github.com/anubra266)! - Improve SSR by omitting the setup step.

* Updated dependencies [[`0e750fa1`](https://github.com/chakra-ui/zag/commit/0e750fa1e8d17f495f7d9fda10385819ac762c7b),
  [`66cb9c99`](https://github.com/chakra-ui/zag/commit/66cb9c998662fd049590d51cfdcd79f03e2f582b),
  [`248a6a03`](https://github.com/chakra-ui/zag/commit/248a6a03d88cedb1f24b6b6cb4ac96444595878f),
  [`c5872be2`](https://github.com/chakra-ui/zag/commit/c5872be2fe057675fb8c7c64ed2c10b99daf697e)]:
  - @zag-js/types@0.2.2
  - @zag-js/live-region@0.1.0
  - @zag-js/core@0.1.8
  - @zag-js/interact-outside@0.1.2

## 0.2.1

### Patch Changes

- [#178](https://github.com/chakra-ui/zag/pull/178)
  [`1abed11b`](https://github.com/chakra-ui/zag/commit/1abed11bda7fc56fd3f77c3b842e89a934ee3253) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - BREAKING 💥: Refactor connect function in favor of uniform APIs
  across frameworks

  Due to the fact that we tried to make "React" the baseline, there was a lot of inherent complexity in how we managed
  types in the codebase.

  We've now removed the `PropTypes` export in favor of passing `normalizeProps` in the `api.connect` function. This is
  now required for React as well.

  You can remove the `<PropTypes>` generic and Zag will auto-infer the types from `normalizeProps`.

  **For Vue and Solid**

  ```diff
  -api.connect<PropTypes>(state, send, normalizeProps)
  +api.connect(state, send, normalizeProps)
  ```

  **For React**

  ```diff
  -api.connect(state, send)
  +api.connect(state, send, normalizeProps)
  ```

- Updated dependencies [[`1abed11b`](https://github.com/chakra-ui/zag/commit/1abed11bda7fc56fd3f77c3b842e89a934ee3253),
  [`ef0c29cf`](https://github.com/chakra-ui/zag/commit/ef0c29cfa874f2fc990872f319affae023bb7cd4),
  [`86155fc0`](https://github.com/chakra-ui/zag/commit/86155fc039cc90fc05c9ce024f8c799e03fde11d),
  [`664e61f9`](https://github.com/chakra-ui/zag/commit/664e61f94844f0405b7e646e4a30b8f0f737f21c),
  [`3a53a1e9`](https://github.com/chakra-ui/zag/commit/3a53a1e97306a9fedf1706b95f8e38b03750c2f3),
  [`b91a3a5c`](https://github.com/chakra-ui/zag/commit/b91a3a5cb56f4e25c46fdfcf8ff0fe0a41d75e66)]:
  - @zag-js/core@0.1.7
  - @zag-js/types@0.2.1
  - @zag-js/dom-utils@0.1.6

## 0.2.0

### Minor Changes

- [#120](https://github.com/chakra-ui/zag/pull/120)
  [`360ef655`](https://github.com/chakra-ui/zag/commit/360ef6551e7363e6fb71f75711ee79b4153ac008) Thanks
  [@anubra266](https://github.com/anubra266)! - added `setValueAtIndex` to the API to set the value of a specific tag

### Patch Changes

- Updated dependencies [[`01a4a520`](https://github.com/chakra-ui/zag/commit/01a4a520abdc2ec88b205acee6d1b25265d5fd3f),
  [`0d2911af`](https://github.com/chakra-ui/zag/commit/0d2911af381bacc9151845e5312f62a5aa2999b2),
  [`01a4a520`](https://github.com/chakra-ui/zag/commit/01a4a520abdc2ec88b205acee6d1b25265d5fd3f)]:
  - @zag-js/dom-utils@0.1.5
  - @zag-js/types@0.2.0
  - @zag-js/auto-resize@0.1.0

## 0.1.7

### Patch Changes

- [`dfae8e35`](https://github.com/chakra-ui/zag/commit/dfae8e351f1851d91a2d5508bd1a875be180c73d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Cleanup types

- Updated dependencies [[`f0fb09f9`](https://github.com/chakra-ui/zag/commit/f0fb09f9bfa6a7919d078c66cf14930acab6bdfd),
  [`5982d826`](https://github.com/chakra-ui/zag/commit/5982d826126a7b83252fcd0b0479079fccb62189),
  [`e2f62c7a`](https://github.com/chakra-ui/zag/commit/e2f62c7a30266e7e2c8b1b10b55a22fb979199ed),
  [`ef2872d7`](https://github.com/chakra-ui/zag/commit/ef2872d7b291fa39c6b6293ae12f522d811a2190),
  [`63c1e3a9`](https://github.com/chakra-ui/zag/commit/63c1e3a996832ccf55e9a3cc1015d05b6ba927e2)]:
  - @zag-js/dom-utils@0.1.4
  - @zag-js/core@0.1.6

## 0.1.6

### Patch Changes

- Updated dependencies [[`cf14f6e9`](https://github.com/chakra-ui/zag/commit/cf14f6e971460bed8a65ae061492446cd47d41c0),
  [`0d3065e9`](https://github.com/chakra-ui/zag/commit/0d3065e94d707d3161d901576421beae66c32aba),
  [`eafec246`](https://github.com/chakra-ui/zag/commit/eafec246b5dfb0c9f4cc421974a8bfa651fe81f0),
  [`587cbec9`](https://github.com/chakra-ui/zag/commit/587cbec9b32ee9e8faef5ceeefb779231b152018)]:
  - @zag-js/types@0.1.2
  - @zag-js/core@0.1.5
  - @zag-js/dom-utils@0.1.3

## 0.1.5

### Patch Changes

- Updated dependencies [[`1274891d`](https://github.com/chakra-ui/zag/commit/1274891dc06ea869dd2db78685aab252b7baec91)]:
  - @zag-js/dom-utils@0.1.2

## 0.1.4

### Patch Changes

- [#89](https://github.com/chakra-ui/zag/pull/89)
  [`a71d5d2a`](https://github.com/chakra-ui/zag/commit/a71d5d2a984e4293ebeb55944e27df20492ad1c0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add incremental support for shadow root in machines

- Updated dependencies [[`bcf247f1`](https://github.com/chakra-ui/zag/commit/bcf247f18afa5413a7b008f5ab5cbd3665350cb9),
  [`a71d5d2a`](https://github.com/chakra-ui/zag/commit/a71d5d2a984e4293ebeb55944e27df20492ad1c0)]:
  - @zag-js/core@0.1.4
  - @zag-js/types@0.1.1

## 0.1.3

### Patch Changes

- Updated dependencies [[`c1a1d41`](https://github.com/chakra-ui/zag/commit/c1a1d4121b5add1b0195633261e9f6b1aca0ff2f),
  [`46ef565`](https://github.com/chakra-ui/zag/commit/46ef5659a855a382af1e5b0e24d35d03466cfb22)]:
  - @zag-js/dom-utils@0.1.1
  - @zag-js/core@0.1.3

## 0.1.2

### Patch Changes

- Updated dependencies [[`3f715bd`](https://github.com/chakra-ui/zag/commit/3f715bdc4f52cdbf71ce9a22a3fc20d31c5fea89)]:
  - @zag-js/core@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies [[`8ef855e`](https://github.com/chakra-ui/zag/commit/8ef855efdf8aaca4355c816cc446bc745e34ec54)]:
  - @zag-js/core@0.1.1

## 0.1.0

### Minor Changes

- [`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

### Patch Changes

- Updated dependencies [[`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1)]:
  - @zag-js/core@0.1.0
  - @zag-js/types@0.1.0
  - @zag-js/dom-utils@0.1.0
