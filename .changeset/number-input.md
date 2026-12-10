---
"@zag-js/number-input": major
---

- Read typed numbers with a built-in parser; `@internationalized/number` is no longer a dependency.

- Add Persian digits in any locale.

- Pause a stepper's spin while the pointer is off the button, and step again when it comes back.

- Fix values smaller than three decimals showing as `0` when `formatOptions` is set, like `0.0001`.

- Fix an empty or sign-only percent being read as `0`.

- Fix the caret landing at the start of the input when focus moves to it after a step.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(numberInput.machine, { id, field: fieldApi })
  ```

- Add `data-readonly` to the root, label, control and input, and `readOnly` to the root state.

- Add the `input-paste` and `form-reset` change reasons.

- Fix the `snapOnStep` docs: it applies to every step, not only scrubbing.

- **Breaking:** Write `onValueInvalid` reasons in kebab-case, like every change reason: `range-underflow` and
  `range-overflow`.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
