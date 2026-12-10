---
"@zag-js/radio-group": major
---

**Breaking:** Remove the indicator. `api.getIndicatorProps()`, `[data-radio-group-indicator]` and
`data-indicator-pending` move to `@zag-js/segmented-control`, which is built for an indicator under the selected item.

```diff
- import * as radio from "@zag-js/radio-group"
+ import * as segmentedControl from "@zag-js/segmented-control"
```

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(radioGroup.machine, { id, field: fieldApi })
  ```

- Add `data-value` to each item, so an item's value can be read without its id.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
