---
"@zag-js/radio-group": major
---

- **Breaking:** Remove the indicator. `api.getIndicatorProps()`, `[data-radio-group-indicator]` and
  `data-indicator-pending` move to `@zag-js/segmented-control`.

  ```diff
  - import * as radio from "@zag-js/radio-group"
  + import * as segmentedControl from "@zag-js/segmented-control"
  ```

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Add `data-value` to each item.

- Add a `hiddenInput` part to the hidden input.

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Fix the hidden input staying checked when a controlled radio group keeps its value, so the form submitted the refused
  value.

- Fix `setValue` reporting the change twice.
