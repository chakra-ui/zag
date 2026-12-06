# @zag-js/autocomplete

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add the autocomplete machine: a text input with
  suggestions, where the value is the text. It takes over inline completion and submit-on-Enter search fields from
  combobox.

  - Add `mode` to control filtering and inline completion, and `submitOnSelect` to submit the form when a suggestion is
    chosen.

  - Add `locale` to match inline completions with the language's rules, like Swedish "å" not completing from "a".

  - **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a
    boolean, or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

  - Fix mounting open, with `defaultOpen` or a controlled `open`, moving focus into the input. Focus only moves on mount
    with `autoFocus`; opening from the trigger, the API or a controlled `open` still focuses the input.

  - Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

  - Add `reason` to `onHighlightChange` details: `pointer`, `keyboard` or `script`.

  - Add `data-disabled` and `data-readonly` to the input.

  - Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
    read-only state.

    ```ts
    useMachine(autocomplete.machine, { id, field: fieldApi })
    ```

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`ad2ca94`](https://github.com/chakra-ui/zag/commit/ad2ca942d9021d07e0db448b34b2b69fa85b1636),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`8459e4e`](https://github.com/chakra-ui/zag/commit/8459e4e1182354d237a4debe8b187ee59eacd83c),
  [`257839c`](https://github.com/chakra-ui/zag/commit/257839ccc00d23af27a429392f5957da105d599e),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/collection@2.0.0-next.5
  - @zag-js/core@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/popper@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5
