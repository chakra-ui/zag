---
"@zag-js/autocomplete": major
---

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function given the `reason` and `target`. Return `false` to keep it open.

- Add the autocomplete machine: a text input with suggestions, where the value is the text. It takes over inline
  completion and submit-on-Enter search fields from combobox.

- Add `mode` to control filtering and inline completion, and `submitOnSelect` to submit the form on selection.

- Add `locale` to match inline completions with the language's rules.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `reason` to `onHighlightChange` details: `pointer`, `keyboard` or `script`.

- Add `data-disabled` and `data-readonly` to the input.

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Add `"agent"` to the open change reasons, for a change an agent makes on the user's behalf.

- Fix mounting open moving focus into the input. Focus moves on mount only with `autoFocus`.
