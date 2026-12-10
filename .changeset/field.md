---
"@zag-js/field": minor
---

- **Breaking:** Remove the `onFocus`, `onBlur`, `onChange` and `onInvalid` handlers from `getInputProps`,
  `getTextareaProps`, `getSelectProps` and `getControlProps`. Keep controls inside the field's root, where they are
  tracked.

- Add `labelId` to the api, and make the api usable as the `field` prop of the components inside it.

  ```ts
  useMachine(select.machine, { id, collection, field: fieldApi })
  ```

- Track every control inside the root, including the hidden inputs of select, checkbox group, radio group, date picker
  and others, so they validate, report `dirty`, `filled` and `touched`, and block submit like a native input.

- Keep focus inside the field while a select's or date picker's popup is open, so opening one doesn't mark it touched.

- Move focus to the first tabbable element when a submit finds the field invalid and its control can't take focus.

- Focus the first control when the label is clicked and no control has the label's id.

- Compare `dirty` with the value on mount after a form reset.

- Fix a control without `item` taking the targeted item's id when `target` is set, and `ids.control` with `target`
  pointing the label at an id no control had.

- Fix error text shown or hidden right after mount, or text parts rendered later, being left out of `aria-describedby`.

- Fix a controlled input inside a field losing what the user types in React.
