---
"@zag-js/autocomplete": major
---

- Add the autocomplete machine: a text input with suggestions, where the value is the text. It takes over inline
  completion and submit-on-Enter search fields from combobox.

- Add `mode` to control filtering and inline completion, and `submitOnSelect` to submit the form when a suggestion is
  chosen.

- Add `locale` to match inline completions with the language's rules, like Swedish "å" not completing from "a".

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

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

- Add `"agent"` to the open change reasons, for a change an agent makes on the user's behalf.
