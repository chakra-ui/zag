# @zag-js/date-picker

## 2.0.0-next.10

### Minor Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Move `name` to a hidden input that
  submits the date as ISO, like `2026-12-25`.

  ```diff
    <input {...api.getInputProps()} />
  + <input {...api.getHiddenInputProps()} />
  ```

  - **Breaking:** Keep typed text that can't be selected, mark the input invalid and block the submit, instead of moving
    the date to `min` or `max` or going back to the last one.

  - **Breaking:** Keep a `value` or `defaultValue` outside `min` and `max`, and mark the picker invalid.

  - Add `api.getInputError()` for the message, `onValueInvalid` for the reason, and `translations.invalidDate` for the
    text.

  - Add `api.getFormatHint()`, like `mm/dd/yyyy`.

  - Add support for typing dates with month names, other separators, and years with an era.

  - Fix pasting or typing an ISO date like `2024-01-15` not selecting that day.

  - Fix letters being blocked in the input when a custom `parse` accepts them.

  - Improve rendering speed by working out the visible month and the date formatters once per render.

  - Make Enter in the input submit the form.

  - Add Alt + ArrowDown in the input to open the calendar on the typed date, with `arrow-key` as the change `reason`.

  - Make Page Up and Page Down move a year in the month view and a decade in the year view.

  - Fix the input keeping a typed date or a clear that a controlled `value` refuses, and showing "undefined" after
    Enter.

  - Fix the selected date changing on blur in `it-CH` and `te`, and typed dates without the year suffix in `bg` and
    `mk`.

  - Fix leaving a month or year picker's input saving today's day instead of the 1st.

  - Fix months that contain `min` or `max` being disabled, and month and year pickers choosing a date before `min`.

  - Fix the calendar staying on the old month when a controlled `value` changes or the form resets.

  - Fix the calendar reopening on the last browsed month when no date is selected. It opens on `defaultFocusedValue` or
    today.

  - Fix arrow keys after clicking a new range start or a day outside the month.

  - Fix a range calendar with one month showing it twice, like "June 2024 - June 2024".

  - Fix the title and accessible name leaving out the second month when a single date calendar shows two.

  - Fix the week number being one behind when the week starts on Sunday, Saturday or Friday, as in `en-US`.

  - Fix focus moving to the wrong place after a click outside when something else happens before a controlled `open`
    changes.

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix popups rendered into another window not being
  placed, focused or dismissed while the main page is hidden.

  - Run their open and close delays on time in that window.

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/popper@2.0.0-next.10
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
  - @zag-js/popper@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`368220d`](https://github.com/chakra-ui/zag/commit/368220d7ed1f42632e6f1e9496aa78b98681c4ac) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `modal` to block outside clicks and lock page
  scroll while the calendar is open.

  - Close the calendar on Android's Back.

  - Fix a late focus frame stealing focus from the field the user moved to.

  - Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.

  - Fix missing `data-invalid` on the trigger.

- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8
  - @zag-js/popper@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- [#3793](https://github.com/chakra-ui/zag/pull/3793)
  [`3ac3ff8`](https://github.com/chakra-ui/zag/commit/3ac3ff80f11ff791bb715f4b3c6caee3a5d066ec) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix `api.format()` using the host's time zone instead
  of the picker's `timeZone`, which could show the previous or next day.

  - Fix the preset trigger's `aria-label` using the host's time zone and English-only dates. The dates passed to
    `translations.presetTrigger` are now formatted with the picker's `locale` and `timeZone`, such as "December 1,
    2026".

  - Fix the `thisWeek` and `lastWeek` range presets ignoring `startOfWeek`.

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/popper@2.0.0-next.7
  - @zag-js/anatomy@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/popper@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `isDateUnavailable` with
  `unavailable`, which takes a date, a `{ start, end }` span, `{ weekday: [0, 6] }`, a function, or a list of these. The
  codemod renames it.

  - **Breaking:** Rename `outsideDaySelectable` to `allowOutsideDaySelection`. The codemod renames it.

  - **Breaking:** Keep `data-unavailable` for days blocked by `unavailable` and `data-disabled` for days outside `min`
    and `max`. Each day used to get both.

  - **Breaking:** Point `data-range-start`, `data-range-end` and `data-in-range` at the hover preview while one is
    shown, and remove `data-hover-range-start` and `data-hover-range-end`. Use `data-in-hover-range` to style the
    preview apart.

  - **Breaking:** Default `timeZone` to the browser's instead of `"UTC"`. Pass `timeZone: "UTC"` for the old behavior.

  - Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

  - Add `persistentElements`: elements that don't count as outside, so pressing them keeps the picker open.

  - Add `initialFocusEl` and `finalFocusEl` to choose where focus goes when the calendar opens and closes.

  - Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
    read-only state.

  - Add `reason` to `onValueChange` details: `item-select`, `input-change`, `enter-key`, `input-blur`, `clear-trigger`,
    `script` or `form-reset`.

  - Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

  - Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

  - Add `allowUnavailableInRange`. Otherwise a range can't span an unavailable date, and days that can't end the range
    are `aria-disabled` once the start is picked.

  - Respect `unavailable` in typed dates, `api.setValue()` and presets, and mark the picker invalid when `value` or
    `defaultValue` holds an unavailable date. A preset that includes an unavailable date is disabled.

  - Reset the value to `defaultValue` with its form, and disable the picker inside a disabled `fieldset`.

  - Fire `input` on the input when a date is picked, so a surrounding field or form library sees it.

  - Fix the view trigger's accessible name hiding its visible month or year. The `viewTrigger` translation is now its
    `aria-description`.

  - Fix week numbers reading `53` instead of `1` for weeks starting in late December.

  - Fix focus moving back to the trigger after a right-click outside.

  - Fix the trigger showing a focus ring after the popup closes from an outside click.

  - Fix text typed into an empty input being cleared in Svelte when the input re-renders.

  - Fix emptying one input of a range clearing the whole range.

  - Fix a hydration mismatch on today's date. Pass the reader's `timeZone` to mark today in the server HTML.

  - Compute each day's state once per render instead of twice.

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`257839c`](https://github.com/chakra-ui/zag/commit/257839ccc00d23af27a429392f5957da105d599e),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/popper@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5

## 2.0.0-next.4

### Major Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`08ea850`](https://github.com/chakra-ui/zag/commit/08ea8502ec357db6f528c71e9f2124dcdb96ca06) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Zag no longer sets a `z-index` on overlays. Set it in
  CSS, using `--layer-index` for the overlay's place in the stack.

  - Fix a `z-index` set on the positioner in CSS being overridden.

  - Fix overlays dropping behind other layers while they animate out. `--layer-index` stays set after close.

  **Breaking:** Move the `z-index` to the positioner (or the backdrop) and add `--layer-index`.

  ```diff
  - [data-popover-content] {
  + [data-popover-positioner] {
  -   z-index: 1400;
  +   z-index: calc(1400 + var(--layer-index));
    }
  ```

  - Popover, menu, select, combobox, hover card, tooltip, date picker, color picker and cascade select no longer copy
    the content's `z-index` onto the positioner or set `--z-index`.

  - Dialog and drawer no longer set `--z-index`. Use `--layer-index` on the backdrop and positioner.

  - The floating panel no longer sets a `z-index`. Style the positioner as above to bring the focused panel to the
    front.

  - The tour no longer copies the content's `z-index` onto dialog steps. Style the positioner with `--tour-layer`.

  - The toast group no longer sets an inline `z-index`. Set it on `[data-toast-group]` in CSS.

  - Remove the `zIndex` and `zIndexFallback` options from `getDismissableLayerStyle`.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`1e1f6da`](https://github.com/chakra-ui/zag/commit/1e1f6da67fb6fb4682a9982a9243eec8f06fb7ae) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - **Breaking:** Spell out "Prev" as "Previous" across the
  API.

  The `prevTrigger` part is now `previousTrigger` in carousel, date picker, pagination, scheduler and steps, including
  its prop getter, data attribute, `ids` key and translation key.

  ```diff
  - <button {...api.getPrevTriggerProps()} />
  + <button {...api.getPreviousTriggerProps()} />

  - [data-carousel-prev-trigger] { ... }
  + [data-carousel-previous-trigger] { ... }

    carousel.machine({
  -   ids: { prevTrigger: "prev" },
  -   translations: { prevTrigger: "Previous slide" },
  +   ids: { previousTrigger: "prev" },
  +   translations: { previousTrigger: "Previous slide" },
    })
  ```

  Pagination and scheduler rename `translations.prevTriggerLabel` to `translations.previousTriggerLabel`.

  | Component              | Before                          | After                                   |
  | ---------------------- | ------------------------------- | --------------------------------------- |
  | Carousel               | `scrollPrev()`, `canScrollPrev` | `scrollPrevious()`, `canScrollPrevious` |
  | Date picker, Scheduler | `goToPrev()`                    | `goToPrevious()`                        |
  | Pagination             | `goToPrevPage()`                | `goToPreviousPage()`                    |
  | Steps                  | `goToPrevStep()`, `hasPrevStep` | `goToPreviousStep()`, `hasPreviousStep` |
  | Tabs                   | `selectPrev()`                  | `selectPrevious()`                      |
  | Tour                   | `prev()`, `hasPrevStep`         | `previous()`, `hasPreviousStep`         |

  The tour's `"prev"` action is now `"previous"`, and its trigger renders `data-type="previous"`.

  ```diff
  - actions: [{ label: "Prev", action: "prev" }],
  + actions: [{ label: "Previous", action: "previous" }],
  - action: (actions) => actions.prev()
  + action: (actions) => actions.previous()
  - translations: { prevStep: "Previous step" }
  + translations: { previousStep: "Previous step" }
  ```

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `reason` to `onOpenChange` details, such as
  `trigger-click`, `escape-key`, `interact-outside`, `item-select` or `script`. Each component exports its
  `OpenChangeReason` type.

  - Add an optional `reason` to `api.setOpen(open, reason)`, defaulting to `script`.

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a preset closing the picker without calling
  `onOpenChange`, and an inline or closed picker calling it.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`12f18ab`](https://github.com/chakra-ui/zag/commit/12f18abeafe47ce181e45ea81552b8400681b1f8) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add a filter input and an empty state to menu and
  select with `popupType: "dialog"`. You filter the items; the input keeps focus while the arrow keys move the
  highlight.

  ```tsx
  <div {...api.getContentProps()}>
    <input {...api.getInputProps()} />
    <div {...api.getEmptyProps()}>{items.length === 0 && "No results"}</div>
    <div {...api.getListProps()}>{/* items */}</div>
  </div>
  ```

  - Add `getEmptyProps()` to combobox and listbox. It's a polite live region, so keep it rendered and toggle its text.

  - Fix a lazily mounted popup inside nested dialogs rendering behind the dialog.

  **Breaking:** Set the highlight with `setHighlightedValue` in every list component, and pass `null` to clear it.

  ```diff
  - api.setHighlightValue("react") // select, combobox, cascade select
  - api.highlightValue("react") // listbox
  + api.setHighlightedValue("react")

  - api.clearHighlightValue()
  + api.setHighlightedValue(null)
  ```

  **Breaking (menu):** Replace `composite` with `popupType`, matching select and combobox.

  ```diff
  - menu.machine({ composite: false })
  + menu.machine({ popupType: "dialog" })
  ```

  - **Menu:** Add `autoHighlight` to highlight the first item as the query changes. A submenu can have its own input;
    `Escape`, `Shift+Tab` or `ArrowLeft` on an empty input returns to the parent's. `onHighlightChange` reports a
    `reason`.

  - **Select:** `Home` and `End` jump to the first or last item when the input is empty, and `alignItemWithTrigger`
    keeps the selected item of a long list next to the trigger.

- Updated dependencies [[`a87b07c`](https://github.com/chakra-ui/zag/commit/a87b07cd7b52ffd9083cd61ea1f135b927e98109),
  [`cb8e73d`](https://github.com/chakra-ui/zag/commit/cb8e73dce228eb9eafb768e3e744fe35e9dac7f9),
  [`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633),
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2),
  [`08ea850`](https://github.com/chakra-ui/zag/commit/08ea8502ec357db6f528c71e9f2124dcdb96ca06),
  [`12f18ab`](https://github.com/chakra-ui/zag/commit/12f18abeafe47ce181e45ea81552b8400681b1f8)]:
  - @zag-js/dismissable@2.0.0-next.4
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/popper@2.0.0-next.4
  - @zag-js/date-utils@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4
  - @zag-js/live-region@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- Updated dependencies [[`76af82f`](https://github.com/chakra-ui/zag/commit/76af82f18e4897c7efd20ed298e0203b36b09932),
  [`f2f2900`](https://github.com/chakra-ui/zag/commit/f2f290078da5058947f020f17311a475abf6cbd5),
  [`5a6c68f`](https://github.com/chakra-ui/zag/commit/5a6c68f390c2535b9da0423597e32e1a5a9eb1de)]:
  - @zag-js/live-region@2.0.0-next.3
  - @zag-js/dismissable@2.0.0-next.3
  - @zag-js/popper@2.0.0-next.3
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/date-utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- [`c806d33`](https://github.com/chakra-ui/zag/commit/c806d331aa7c0c2f066d1ffea08542ca2eff3f91) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-invalid` to `getLabelProps()` and `getControlProps()` so
  the label and control can be styled when `invalid` is set.
- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`021c599`](https://github.com/chakra-ui/zag/commit/021c599ef5011efc97f2e4bacc55c0a05791d5bf),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`afdeee4`](https://github.com/chakra-ui/zag/commit/afdeee4f44e8ffc8e05cb4a4e76a770e303086f7),
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/dismissable@2.0.0-next.2
  - @zag-js/popper@2.0.0-next.2
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2
  - @zag-js/date-utils@2.0.0-next.2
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

### Patch Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`037af89`](https://github.com/chakra-ui/zag/commit/037af89695fa2459fe496c419cbf56ed56510d78) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Move layer stack styles and attributes into machine
  connect props so framework renders cannot overwrite them.

  **Breaking:** `trackDismissableElement` now requires `onLayerChange`. Apply the emitted snapshot's layer index,
  nesting metadata, and pointer blocking state to the registered element through your framework's render output.

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`8148d4d`](https://github.com/chakra-ui/zag/commit/8148d4dc44c1d3638869c2fdcf4d9e5fba14decd) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fix positioner appearing in the top-left corner on first
  open (most visible in the Svelte adapter). The positioner now stays hidden off-screen via a CSS variable fallback in
  `transform` instead of a `positioned`-gated `opacity`. This keeps the framework-managed style static, so reactive
  re-renders no longer clobber the `--x`/`--y` variables popper sets.

  As a result, the internal `positioned` context flag is removed from positioned machines (popover, menu, select, etc.).

  Also fixes `cascade-select` positioning: it now sets the initial placement before measuring and defers the first
  placement computation (matching the other components), so it positions correctly on open — including `defaultOpen`.

- Updated dependencies [[`037af89`](https://github.com/chakra-ui/zag/commit/037af89695fa2459fe496c419cbf56ed56510d78),
  [`8148d4d`](https://github.com/chakra-ui/zag/commit/8148d4dc44c1d3638869c2fdcf4d9e5fba14decd)]:
  - @zag-js/dismissable@2.0.0-next.1
  - @zag-js/popper@2.0.0-next.1
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/date-utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/live-region@2.0.0-next.1

## 2.0.0-next.0

## 1.49.1

### Patch Changes

- [`a955663`](https://github.com/chakra-ui/zag/commit/a955663d84b14541c58c7862f4978849a709143a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix text typed into an empty date picker input being cleared in
  Svelte when the input re-renders, for example when `invalid` changes.
- Updated dependencies [[`2c886b6`](https://github.com/chakra-ui/zag/commit/2c886b6b92aff16d71f350d3fe1e4d90094f9593),
  [`76a6c81`](https://github.com/chakra-ui/zag/commit/76a6c8142cfc85c26b4cd0d5c32df35f419b8ae6)]:
  - @zag-js/date-utils@1.49.1
  - @zag-js/dismissable@1.49.1
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/live-region@1.49.1
  - @zag-js/popper@1.49.1

## 1.49.0

### Patch Changes

- [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix the view trigger's accessible name hiding its visible month
  or year text. The `viewTrigger` translation is now the trigger's `aria-description` instead of its `aria-label`, and
  is omitted when there's no next view.
  - Add `aria-description` to the typed ARIA attributes.
- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c),
  [`2b69503`](https://github.com/chakra-ui/zag/commit/2b6950371da7e8c67cc553440f7c04a1047d9a2a)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/date-utils@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/dismissable@1.49.0
  - @zag-js/popper@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0
  - @zag-js/live-region@1.49.0

## 1.48.0

### Patch Changes

- [#3586](https://github.com/chakra-ui/zag/pull/3586)
  [`18987a3`](https://github.com/chakra-ui/zag/commit/18987a326534cc6a6f85ee0a52201c8c6460c748) Thanks
  [@fricklerhandwerk](https://github.com/fricklerhandwerk)! - - Fix the range date picker writing the text committed in
  one input into the other when focus moves before the input sync runs.
- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dismissable@1.48.0
  - @zag-js/dom-query@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/popper@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0
  - @zag-js/date-utils@1.48.0
  - @zag-js/live-region@1.48.0

## 1.47.0

### Patch Changes

- [#3500](https://github.com/chakra-ui/zag/pull/3500)
  [`38ebab2`](https://github.com/chakra-ui/zag/commit/38ebab2d447b06e074f6150afa7324dcf0cc1b24) Thanks
  [@jsabutis](https://github.com/jsabutis)! - - Fix Space not selecting the focused date in the calendar.
  - Fix focus being pulled back to the input or trigger after closing when focus had moved elsewhere.
  - Fix the trigger missing its focus ring in Firefox after closing with Escape.
  - Fix Escape not closing the content right after it opens.
- Updated dependencies [[`d597306`](https://github.com/chakra-ui/zag/commit/d5973062d830ea2128c27f5eb1807f5807e076e8),
  [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1),
  [`60833ac`](https://github.com/chakra-ui/zag/commit/60833acda3f96b94c99464d0a2d3abbdeb5a87d5),
  [`b8c35b6`](https://github.com/chakra-ui/zag/commit/b8c35b69b03bf094fe99fe2df67abbaa72dabcbb)]:
  - @zag-js/dismissable@1.47.0
  - @zag-js/dom-query@1.47.0
  - @zag-js/live-region@1.47.0
  - @zag-js/popper@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0
  - @zag-js/date-utils@1.47.0

## 1.46.0

### Patch Changes

- [#3422](https://github.com/chakra-ui/zag/pull/3422)
  [`062621a`](https://github.com/chakra-ui/zag/commit/062621a149d3bf9471b28ca4549ac148f0cfdb2c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fixed issue where the calendar grid had no accessible name. It
  is now labelled with the visible month, formatted in the picker's `locale`.
  - Removed the English-only `aria-roledescription` from the content and table parts.
  - Fixed issue where `translations.placeholder` was ignored by the input placeholder.
- Updated dependencies [[`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93)]:
  - @zag-js/dismissable@1.46.0
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/date-utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/live-region@1.46.0
  - @zag-js/popper@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641),
  [`6688282`](https://github.com/chakra-ui/zag/commit/668828229eb47730be2a9da78956ff3fd01317fb)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/popper@1.45.0
  - @zag-js/dismissable@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0
  - @zag-js/date-utils@1.45.0
  - @zag-js/live-region@1.45.0

## 1.44.0

### Patch Changes

- [`c806d33`](https://github.com/chakra-ui/zag/commit/c806d331aa7c0c2f066d1ffea08542ca2eff3f91) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-invalid` to `getLabelProps()` and `getControlProps()` so
  the label and control can be styled when `invalid` is set.

- [`ac82db1`](https://github.com/chakra-ui/zag/commit/ac82db13c5db8dce8547f0582e38bf2cc7b62ec0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix year cells being disabled when they fall outside the decade
  currently in view, even with no `min` or `max` set. Only `min` and `max` decide whether a year can be selected now.
  Cells outside the visible decade still get `data-outside-range` for styling, and remain excluded from the hovered
  range in a year range picker.

  Also fix `End` in the year view focusing two years past the last cell in the grid.

  **Breaking:** `getDecadeRange` from `@zag-js/date-utils` no longer accepts the `{ strict }` option and always returns
  the ten years of the decade. It previously returned twelve by default, which is what put `End` out of bounds. Drop the
  option if you were passing `{ strict: true }`; there is no replacement for the twelve-year form.

- [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `api.setOpen` ignoring a second call made in the same tick.
  `setOpen(true)` immediately followed by `setOpen(false)` left the component open instead of closed, and only worked if
  you awaited a microtask between the two calls.

  The last call in a tick now wins, and calling `setOpen` repeatedly with the same value still invokes `onOpenChange`
  once. Drawer's `api.setSnapPoint` had the same problem and behaves the same way now.

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`ac82db1`](https://github.com/chakra-ui/zag/commit/ac82db13c5db8dce8547f0582e38bf2cc7b62ec0),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/date-utils@1.44.0
  - @zag-js/dismissable@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/popper@1.44.0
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
  - @zag-js/dismissable@1.43.3
  - @zag-js/popper@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/utils@1.43.3
  - @zag-js/date-utils@1.43.3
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
  - @zag-js/dismissable@1.43.2
  - @zag-js/popper@1.43.2
  - @zag-js/anatomy@1.43.2
  - @zag-js/date-utils@1.43.2
  - @zag-js/live-region@1.43.2

## 1.43.1

### Patch Changes

- [`96f21cd`](https://github.com/chakra-ui/zag/commit/96f21cd0d1fe556ff3b8e3f2b7d4a564054162eb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix the `translations` prop requiring every message to be
  supplied. It's now typed as `Partial<IntlTranslations>`, so you can override a single message and let the rest fall
  back to the defaults.

- [`1be6c5a`](https://github.com/chakra-ui/zag/commit/1be6c5a8d9ba0088bd3656ad0145724999df6839) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix the `aria-label` from `getViewTriggerProps()` naming the wrong
  view. In day view it announced "Switch to year view" while the trigger actually switches to month view.
  `translations.viewTrigger` now receives the resolved next view, and the trigger disables itself once there's no
  further view to switch to.

  Fix `translations.dayCell()` announcing the generic "Choose" label for dates between a selected range's start and end.
  It now announces "In range".

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/dismissable@1.43.1
  - @zag-js/popper@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1
  - @zag-js/date-utils@1.43.1
  - @zag-js/live-region@1.43.1

## 1.43.0

### Patch Changes

- [#3200](https://github.com/chakra-ui/zag/pull/3200)
  [`913e0f4`](https://github.com/chakra-ui/zag/commit/913e0f4a68171f527ed43ad1d98418accba8a711) Thanks
  [@olaf-k](https://github.com/olaf-k)! - Fix date picker behavior for disabled and read-only states, controlled open
  state, min view defaults, and month/year multi-select limits.

- [#3205](https://github.com/chakra-ui/zag/pull/3205)
  [`a968447`](https://github.com/chakra-ui/zag/commit/a968447fe854e402f41b1a94f491bd980abdd04b) Thanks
  [@olaf-k](https://github.com/olaf-k)! - Fix keyboard range selection to match the pointer behavior.

- [#3205](https://github.com/chakra-ui/zag/pull/3205)
  [`d0baf58`](https://github.com/chakra-ui/zag/commit/d0baf5867297455e0356d67cec95fd6b7fecd1f4) Thanks
  [@olaf-k](https://github.com/olaf-k)! - Resume range selection when reopening the calendar with an incomplete range.

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/popper@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/dismissable@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0
  - @zag-js/date-utils@1.43.0
  - @zag-js/live-region@1.43.0

## 1.42.0

### Patch Changes

- [`ac7a81a`](https://github.com/chakra-ui/zag/commit/ac7a81a3fcae86500cdf15703118318570f976d5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Allow typing dates using the locale's native numerals (e.g.
  Arabic-Indic `٠-٩`, Devanagari `०-९`) in addition to ASCII digits. Latin-locale behavior is unchanged.

- [#3189](https://github.com/chakra-ui/zag/pull/3189)
  [`fa37b7e`](https://github.com/chakra-ui/zag/commit/fa37b7e1537b8963a22db356d7b077bb160430ef) Thanks
  [@olaf-k](https://github.com/olaf-k)! - Adds date reordering on blur for range selection to match other selection
  paths.

- [#3191](https://github.com/chakra-ui/zag/pull/3191)
  [`0062c9b`](https://github.com/chakra-ui/zag/commit/0062c9b408bbc13f1d2fa91d2d0d769b444ed49b) Thanks
  [@olaf-k](https://github.com/olaf-k)! - Fix day view briefly flashing when closing the date picker from the month or
  year view.

- [#3175](https://github.com/chakra-ui/zag/pull/3175)
  [`8710898`](https://github.com/chakra-ui/zag/commit/8710898ca6abaede20332c68033abf0581b16dd7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `visibleRangeText` returning a stale value when multiple date
  pickers with different `selectionMode` (or `timeZone`) share the same visible range. The internal memo key now
  includes `selectionMode` and `timeZone`, preventing a `range`-formatted label (e.g. `June 2026 - June 2026`) from
  leaking into a `single`/`multiple` picker that should show `June 2026`. This previously surfaced as SSR hydration
  mismatches.
- Updated dependencies [[`ac7a81a`](https://github.com/chakra-ui/zag/commit/ac7a81a3fcae86500cdf15703118318570f976d5)]:
  - @zag-js/date-utils@1.42.0
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dismissable@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/live-region@1.42.0
  - @zag-js/popper@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/date-utils@1.41.2
  - @zag-js/dismissable@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/live-region@1.41.2
  - @zag-js/popper@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies [[`b39524c`](https://github.com/chakra-ui/zag/commit/b39524c181ca435e304a02f146a121d0184baf1f)]:
  - @zag-js/dismissable@1.41.1
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/date-utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/live-region@1.41.1
  - @zag-js/popper@1.41.1

## 1.41.0

### Patch Changes

- [`6656545`](https://github.com/chakra-ui/zag/commit/6656545e99156b36f7e4b991692c79a5b75edf08) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `VALUE.CLEAR` not resetting `activeIndex` and `hoveredValue`
  in range mode when `getInputProps` inputs are not rendered.

- [`8715c64`](https://github.com/chakra-ui/zag/commit/8715c64306f62219e53c9cdbd3695607d50406a4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where the date input was not writable in locales whose
  date format separator contains more than one character (e.g. `cs-CZ`, `sk-SK`, `hu-HU`, `ko-KR` which use `". "`)

- [`218b327`](https://github.com/chakra-ui/zag/commit/218b327d63cd27c1df3ac566dc8a34462ee12be0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue in Firefox where native month/year `<select>` is not
  interactive when the picker is inside a modal dialog.

- [`829f78c`](https://github.com/chakra-ui/zag/commit/829f78cd297cf256d26fab8b5b43a233b9af8c9b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix range selection with `outsideDaySelectable`: hovering
  outside-month days no longer changes the visible month; hover preview for the end date still updates.

- [#3130](https://github.com/chakra-ui/zag/pull/3130)
  [`005e8fa`](https://github.com/chakra-ui/zag/commit/005e8fafdcb1226fd2a3a07617a47cc76c2d823f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-side` to placement-aware parts based on the current
  placement.

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`6dbc33a`](https://github.com/chakra-ui/zag/commit/6dbc33aceee09aba5cfe036a128b9efc76a442d0),
  [`8715c64`](https://github.com/chakra-ui/zag/commit/8715c64306f62219e53c9cdbd3695607d50406a4),
  [`027d513`](https://github.com/chakra-ui/zag/commit/027d5139da08fe0bf628c40e31dd488f1dde17d1),
  [`352f21e`](https://github.com/chakra-ui/zag/commit/352f21e170334a3fb50c2d9252ed45d1540ddd71),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`0973473`](https://github.com/chakra-ui/zag/commit/09734734e78624f13b1a2d0fcf56c94a3b3ed6a7),
  [`020d79d`](https://github.com/chakra-ui/zag/commit/020d79d057438ba841c9fe1a88504938c23efe73),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/date-utils@1.41.0
  - @zag-js/dismissable@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/popper@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0
  - @zag-js/live-region@1.41.0

## 1.40.0

### Patch Changes

- [`00809cd`](https://github.com/chakra-ui/zag/commit/00809cd3adeb17d4c10efd5a91d87b903d13d05b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `isDateEqual` to consider time components of
  `CalendarDateTime` and `ZonedDateTime` values.

  This ensures `onValueChange` fires correctly when time segments change in the date input.

- Updated dependencies [[`00809cd`](https://github.com/chakra-ui/zag/commit/00809cd3adeb17d4c10efd5a91d87b903d13d05b),
  [`8181b98`](https://github.com/chakra-ui/zag/commit/8181b98c75305a037958eedf42cd13c95a6b439c)]:
  - @zag-js/date-utils@1.40.0
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dismissable@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/live-region@1.40.0
  - @zag-js/popper@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies [[`44367ff`](https://github.com/chakra-ui/zag/commit/44367ffcf11d76953cae1eb4be5ebbaaf9439b82)]:
  - @zag-js/popper@1.39.1
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/date-utils@1.39.1
  - @zag-js/dismissable@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/live-region@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/date-utils@1.39.0
  - @zag-js/dismissable@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/live-region@1.39.0
  - @zag-js/popper@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/date-utils@1.38.2
  - @zag-js/dismissable@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/live-region@1.38.2
  - @zag-js/popper@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6),
  [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/popper@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/date-utils@1.38.1
  - @zag-js/dismissable@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/live-region@1.38.1

## 1.38.0

### Minor Changes

- [`0b9b980`](https://github.com/chakra-ui/zag/commit/0b9b9801d02dff726f67ebd1a935622958257a28) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add missing range data attributes to month and year cell triggers
  for range picker mode.
  - `data-range-start`, `data-range-end`, `data-in-hover-range`, `data-hover-range-start`, `data-hover-range-end` now
    render on month and year cell triggers (previously only on day cells).
  - `TableCellState` now includes `firstInRange`, `lastInRange`, `inHoveredRange`, `firstInHoveredRange`,
    `lastInHoveredRange`, and `outsideRange`.
  - **Fixed:** Year cell `selectable` state was inverted, causing years outside the visible decade or min/max range to
    appear selectable.
  - **Improved:** Range boundary dates now announce "Starting range from {date}" and "Range ending at {date}" for better
    screen reader context.
  - **Changed:** `DayTableCellState.formattedDate` removed — use `valueText` instead (inherited from `TableCellState`).

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/dismissable@1.38.0
  - @zag-js/popper@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0
  - @zag-js/date-utils@1.38.0
  - @zag-js/live-region@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/date-utils@1.37.0
  - @zag-js/dismissable@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/live-region@1.37.0
  - @zag-js/popper@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/dismissable@1.36.0
  - @zag-js/popper@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0
  - @zag-js/date-utils@1.36.0
  - @zag-js/live-region@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/date-utils@1.35.3
  - @zag-js/dismissable@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/live-region@1.35.3
  - @zag-js/popper@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/dismissable@1.35.2
  - @zag-js/popper@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/date-utils@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/live-region@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/date-utils@1.35.1
  - @zag-js/dismissable@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/live-region@1.35.1
  - @zag-js/popper@1.35.1

## 1.35.0

### Minor Changes

- [`4ac700a`](https://github.com/chakra-ui/zag/commit/4ac700a89ae1150aef9d0cd2a878e724052d4828) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add non-Gregorian calendar support via `createCalendar` prop
  - Support Persian, Buddhist, Islamic, Hebrew, and other calendar systems
  - Month names, year ranges, formatters, and navigation now respect the active calendar

### Patch Changes

- [`d99e182`](https://github.com/chakra-ui/zag/commit/d99e182f3beb6da1d1fb16da2602705c0765bf91) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-type` to weekend table header and cell

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0),
  [`4ac700a`](https://github.com/chakra-ui/zag/commit/4ac700a89ae1150aef9d0cd2a878e724052d4828)]:
  - @zag-js/core@1.35.0
  - @zag-js/date-utils@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dismissable@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/live-region@1.35.0
  - @zag-js/popper@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/date-utils@1.34.1
  - @zag-js/dismissable@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/live-region@1.34.1
  - @zag-js/popper@1.34.1

## 1.34.0

### Minor Changes

- [`26ffbba`](https://github.com/chakra-ui/zag/commit/26ffbbae442c03cb211ec6dc1b801b5aa79a9cd8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **DatePicker**
  - Fix `api.selectToday()` sending incorrect value format to state machine
  - Add `focus` option to `api.clearValue({ focus?: boolean })`
  - Add `api.setTime(time, index?)` for date-time picker support
  - Preserve time/timezone when selecting new dates (`CalendarDateTime` and `ZonedDateTime`)
  - Add `maxSelectedDates` prop to limit the number of selected dates in `multiple` selection mode
  - Add `api.isMaxSelected` to check if the maximum number of dates has been selected
  - Add `openOnClick` prop to open the calendar when clicking the input field (defaults to `false`)

  **Date utils**
  - Fix `constrainValue` stripping time from `CalendarDateTime`/`ZonedDateTime` values

- [`75788b9`](https://github.com/chakra-ui/zag/commit/75788b974d75812f13862990da3ddc1715a9849d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `showWeekNumbers` support to the date picker. When enabled,
  the day view displays an ISO 8601 week number column. Added `getWeekOfYear` to date-utils for week number calculation.

### Patch Changes

- [`10b4211`](https://github.com/chakra-ui/zag/commit/10b4211f6365a497f37dbf37bcff0802bf1ac9ea) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve focus management in trigger-only mode. When no input
  elements exist, focus now correctly returns to the trigger element after selecting a date or clearing the value.

- [`8a02d5c`](https://github.com/chakra-ui/zag/commit/8a02d5c2785a4c1359204c092de3d63445257203) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **Date Picker**: Export `DateValue` type locally instead of
  re-exporting from `@internationalized/date`, since that package doesn't export this type in v3.10.0+
- Updated dependencies [[`26ffbba`](https://github.com/chakra-ui/zag/commit/26ffbbae442c03cb211ec6dc1b801b5aa79a9cd8),
  [`8a02d5c`](https://github.com/chakra-ui/zag/commit/8a02d5c2785a4c1359204c092de3d63445257203),
  [`75788b9`](https://github.com/chakra-ui/zag/commit/75788b974d75812f13862990da3ddc1715a9849d),
  [`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c)]:
  - @zag-js/date-utils@1.34.0
  - @zag-js/popper@1.34.0
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dismissable@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/live-region@1.34.0

## 1.33.1

### Patch Changes

- [`18e0812`](https://github.com/chakra-ui/zag/commit/18e0812292dc03f76284c058efa385de324c7d71) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `visibleRangeText` to show correct format based on current
  view (year/month/day).

- Updated dependencies [[`9817e4c`](https://github.com/chakra-ui/zag/commit/9817e4cb3b18d93408b95e7c827d35801b01a267)]:
  - @zag-js/dismissable@1.33.1
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/date-utils@1.33.1
  - @zag-js/dom-query@1.33.1
  - @zag-js/live-region@1.33.1
  - @zag-js/popper@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/date-utils@1.33.0
  - @zag-js/dismissable@1.33.0
  - @zag-js/dom-query@1.33.0
  - @zag-js/live-region@1.33.0
  - @zag-js/popper@1.33.0

## 1.32.0

### Minor Changes

- [#2881](https://github.com/chakra-ui/zag/pull/2881)
  [`7ba60aa`](https://github.com/chakra-ui/zag/commit/7ba60aa89c8ba03fbe8e5c6e5a94597141476d31) Thanks
  [@IvanKalinin](https://github.com/IvanKalinin)! - Add `onVisibleRangeChange` callback to notify when the visible date
  range changes.

  This callback fires when:
  - Clicking next/prev triggers
  - Selecting a month from the month dropdown
  - Selecting a year from the year dropdown
  - Focusing a date outside the current visible range
  - Any other action that changes the visible range

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/date-utils@1.32.0
  - @zag-js/dismissable@1.32.0
  - @zag-js/dom-query@1.32.0
  - @zag-js/live-region@1.32.0
  - @zag-js/popper@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/date-utils@1.31.1
  - @zag-js/dismissable@1.31.1
  - @zag-js/dom-query@1.31.1
  - @zag-js/live-region@1.31.1
  - @zag-js/popper@1.31.1

## 1.31.0

### Patch Changes

- [`2c61aac`](https://github.com/chakra-ui/zag/commit/2c61aac0a3a6f9ee02b8ba29bd9a8eff7b8ea3c2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where date picker input does not update format when
  locale changes.

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/date-utils@1.31.0
  - @zag-js/dismissable@1.31.0
  - @zag-js/dom-query@1.31.0
  - @zag-js/live-region@1.31.0
  - @zag-js/popper@1.31.0

## 1.30.0

### Patch Changes

- [`fd6aaae`](https://github.com/chakra-ui/zag/commit/fd6aaae0897507d6292c75e1d29caac7f91fdead) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `required` and `invalid` props in date-picker
  - Add `required` prop to mark the date picker as required for form validation
  - Add `invalid` prop to mark the date picker as invalid
  - Both props are now properly passed to the input element with appropriate ARIA attributes
  - Exposed `disabled` and `invalid` in the date picker API for better state access

- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/date-utils@1.30.0
  - @zag-js/dismissable@1.30.0
  - @zag-js/dom-query@1.30.0
  - @zag-js/live-region@1.30.0
  - @zag-js/popper@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/date-utils@1.29.1
  - @zag-js/dismissable@1.29.1
  - @zag-js/dom-query@1.29.1
  - @zag-js/live-region@1.29.1
  - @zag-js/popper@1.29.1

## 1.29.0

### Patch Changes

- [`2190620`](https://github.com/chakra-ui/zag/commit/2190620fa1ae9da11256ed5145a4f15979a947e6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `value` to `OpenChangeDetails` for combobox, select,
  color-picker, and date-picker components.

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/date-utils@1.29.0
  - @zag-js/dismissable@1.29.0
  - @zag-js/dom-query@1.29.0
  - @zag-js/live-region@1.29.0
  - @zag-js/popper@1.29.0

## 1.28.0

### Patch Changes

- [`ed34d8b`](https://github.com/chakra-ui/zag/commit/ed34d8b8f28d09deb1c6ff7286a69268c2374f6e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where the range date picker crashes when typing the end
  date first and blurring the input field multiple times.
- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/dismissable@1.28.0
  - @zag-js/popper@1.28.0
  - @zag-js/anatomy@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/utils@1.28.0
  - @zag-js/date-utils@1.28.0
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
  - @zag-js/utils@1.27.1
  - @zag-js/date-utils@1.27.1
  - @zag-js/dismissable@1.27.1
  - @zag-js/dom-query@1.27.1
  - @zag-js/live-region@1.27.1
  - @zag-js/popper@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/dom-query@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/dismissable@1.27.0
  - @zag-js/popper@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/types@1.27.0
  - @zag-js/date-utils@1.27.0
  - @zag-js/live-region@1.27.0

## 1.26.5

### Patch Changes

- [`75f1899`](https://github.com/chakra-ui/zag/commit/75f1899378e0ba6edc43da9ac31a46650ee59e02) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix crash in range date picker when typing end date first by
  adding `null`/`undefined` checks when accessing date properties.
- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/date-utils@1.26.5
  - @zag-js/dismissable@1.26.5
  - @zag-js/dom-query@1.26.5
  - @zag-js/live-region@1.26.5
  - @zag-js/popper@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/date-utils@1.26.4
  - @zag-js/dismissable@1.26.4
  - @zag-js/dom-query@1.26.4
  - @zag-js/live-region@1.26.4
  - @zag-js/popper@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/date-utils@1.26.3
  - @zag-js/dismissable@1.26.3
  - @zag-js/dom-query@1.26.3
  - @zag-js/live-region@1.26.3
  - @zag-js/popper@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/date-utils@1.26.2
  - @zag-js/dismissable@1.26.2
  - @zag-js/dom-query@1.26.2
  - @zag-js/live-region@1.26.2
  - @zag-js/popper@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/date-utils@1.26.1
  - @zag-js/dismissable@1.26.1
  - @zag-js/dom-query@1.26.1
  - @zag-js/live-region@1.26.1
  - @zag-js/popper@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/date-utils@1.26.0
  - @zag-js/dismissable@1.26.0
  - @zag-js/dom-query@1.26.0
  - @zag-js/live-region@1.26.0
  - @zag-js/popper@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/date-utils@1.25.0
  - @zag-js/dismissable@1.25.0
  - @zag-js/dom-query@1.25.0
  - @zag-js/live-region@1.25.0
  - @zag-js/popper@1.25.0

## 1.24.2

### Patch Changes

- [`9181889`](https://github.com/chakra-ui/zag/commit/91818897e1e1e95b5ebc8b5ea9f73a66c2f96ed0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where year range picker doesn't show the hovered range

- Updated dependencies [[`05bf37a`](https://github.com/chakra-ui/zag/commit/05bf37aeb332f3666aa8cb4d586481b7a60a9374),
  [`9181889`](https://github.com/chakra-ui/zag/commit/91818897e1e1e95b5ebc8b5ea9f73a66c2f96ed0)]:
  - @zag-js/date-utils@1.24.2
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dismissable@1.24.2
  - @zag-js/dom-query@1.24.2
  - @zag-js/live-region@1.24.2
  - @zag-js/popper@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/date-utils@1.24.1
  - @zag-js/dismissable@1.24.1
  - @zag-js/dom-query@1.24.1
  - @zag-js/live-region@1.24.1
  - @zag-js/popper@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/date-utils@1.24.0
  - @zag-js/dismissable@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/live-region@1.24.0
  - @zag-js/popper@1.24.0

## 1.23.0

### Minor Changes

- [`352c638`](https://github.com/chakra-ui/zag/commit/352c638b9d2bc9f603f3323a4bb18a87ae3fd9ab) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for layer types in dismissable layer stack. Layers can
  now be categorized as `dialog`, `popover`, `menu`, or `listbox`. This enables:
  - `data-nested` attribute on nested layers of the same type
  - `data-has-nested` attribute on parent layers with nested children of the same type
  - `--nested-layer-count` CSS variable indicating the number of nested layers of the same type

### Patch Changes

- [#2697](https://github.com/chakra-ui/zag/pull/2697)
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a) Thanks
  [@nikparo](https://github.com/nikparo)! - Fix issue where `isActiveElement` checks don't consider the Shadow DOM.

- [`e55d277`](https://github.com/chakra-ui/zag/commit/e55d2771642c1c27089717a3628871ead7052d27) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `disabled` property for years in `getYearsGrid`
  function.

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`352c638`](https://github.com/chakra-ui/zag/commit/352c638b9d2bc9f603f3323a4bb18a87ae3fd9ab),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/dismissable@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/popper@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/utils@1.23.0
  - @zag-js/date-utils@1.23.0
  - @zag-js/live-region@1.23.0

## 1.22.1

### Patch Changes

- [`6074d4c`](https://github.com/chakra-ui/zag/commit/6074d4cd58ed1eae2ba3dfef2a434132bd1aa9bc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where datepicker doesn't revert to a valid value when
  the input value exceeds the min/max and blurred

- Updated dependencies []:
  - @zag-js/anatomy@1.22.1
  - @zag-js/core@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/utils@1.22.1
  - @zag-js/date-utils@1.22.1
  - @zag-js/dismissable@1.22.1
  - @zag-js/dom-query@1.22.1
  - @zag-js/live-region@1.22.1
  - @zag-js/popper@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies [[`c1f9b45`](https://github.com/chakra-ui/zag/commit/c1f9b45cf71308b1376fc70d0c5b785fd0a8e275)]:
  - @zag-js/dismissable@1.22.0
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/date-utils@1.22.0
  - @zag-js/dom-query@1.22.0
  - @zag-js/live-region@1.22.0
  - @zag-js/popper@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/date-utils@1.21.9
  - @zag-js/dismissable@1.21.9
  - @zag-js/dom-query@1.21.9
  - @zag-js/live-region@1.21.9
  - @zag-js/popper@1.21.9

## 1.21.8

### Patch Changes

- [#2658](https://github.com/chakra-ui/zag/pull/2658)
  [`5778795`](https://github.com/chakra-ui/zag/commit/5778795130da1f8aa09adb02429d51912f05adcb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix keyboard navigation issue where pressing HOME key in month
  view would incorrectly jump to an invalid date instead of January, potentially causing date selection errors.
  - Clear hover state immediately when completing range selection instead of waiting for pointer to leave the calendar
    area.

- [#2658](https://github.com/chakra-ui/zag/pull/2658)
  [`5778795`](https://github.com/chakra-ui/zag/commit/5778795130da1f8aa09adb02429d51912f05adcb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - fix(date-picker): ensure Month/Year select labels update under
  min/max constraints
  - Sync Month/Year `<select>` values when `startValue` changes so the labels reflect the visible month/year even if
    `focusedValue` doesn't change.
  - Add `hash` for `startValue` to enable efficient watcher updates.
  - Remove duplicate select sync from `focusedValue` watcher (syncs now only on `startValue`).
  - Expose `disabled` on `api.getMonths()` and `api.getYears()` results to indicate options out of range for current
    constraints.
  - Update Next.js examples to apply `disabled` on `<option>`.

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/dismissable@1.21.8
  - @zag-js/popper@1.21.8
  - @zag-js/anatomy@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/utils@1.21.8
  - @zag-js/date-utils@1.21.8
  - @zag-js/live-region@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.7
  - @zag-js/core@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/utils@1.21.7
  - @zag-js/date-utils@1.21.7
  - @zag-js/dismissable@1.21.7
  - @zag-js/dom-query@1.21.7
  - @zag-js/live-region@1.21.7
  - @zag-js/popper@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/date-utils@1.21.6
  - @zag-js/dismissable@1.21.6
  - @zag-js/dom-query@1.21.6
  - @zag-js/live-region@1.21.6
  - @zag-js/popper@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/date-utils@1.21.5
  - @zag-js/dismissable@1.21.5
  - @zag-js/dom-query@1.21.5
  - @zag-js/live-region@1.21.5
  - @zag-js/popper@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/date-utils@1.21.4
  - @zag-js/dismissable@1.21.4
  - @zag-js/dom-query@1.21.4
  - @zag-js/live-region@1.21.4
  - @zag-js/popper@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/date-utils@1.21.3
  - @zag-js/dismissable@1.21.3
  - @zag-js/dom-query@1.21.3
  - @zag-js/live-region@1.21.3
  - @zag-js/popper@1.21.3

## 1.21.2

### Patch Changes

- [#2617](https://github.com/chakra-ui/zag/pull/2617)
  [`b59fce3`](https://github.com/chakra-ui/zag/commit/b59fce37036deeb075734f2b464caebd6b57bb3e) Thanks
  [@isBatak](https://github.com/isBatak)! - Expose `data-inline` attribute on Content part to enable distinct styling
  for inline date pickers versus popover date pickers.
- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/date-utils@1.21.2
  - @zag-js/dismissable@1.21.2
  - @zag-js/dom-query@1.21.2
  - @zag-js/live-region@1.21.2
  - @zag-js/popper@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/date-utils@1.21.1
  - @zag-js/dismissable@1.21.1
  - @zag-js/dom-query@1.21.1
  - @zag-js/live-region@1.21.1
  - @zag-js/popper@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/date-utils@1.21.0
  - @zag-js/dismissable@1.21.0
  - @zag-js/dom-query@1.21.0
  - @zag-js/live-region@1.21.0
  - @zag-js/popper@1.21.0

## 1.20.1

### Patch Changes

- [`4a50c58`](https://github.com/chakra-ui/zag/commit/4a50c58357c53df27fa85cb65a1add4f31f21f6a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where hovered range was connect to selected values,
  when it shouldn't

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/date-utils@1.20.1
  - @zag-js/dismissable@1.20.1
  - @zag-js/dom-query@1.20.1
  - @zag-js/live-region@1.20.1
  - @zag-js/popper@1.20.1

## 1.20.0

### Minor Changes

- [`1e82a49`](https://github.com/chakra-ui/zag/commit/1e82a491e6963156335ce722b6eacc1a35b48e35) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add hover range preview support for date picker range selection
  - Added `inHoveredRange`, `firstInHoveredRange`, and `lastInHoveredRange` properties to `DayTableCellState`
  - Added corresponding data attributes `data-in-hover-range`, `data-hover-range-start`, and `data-hover-range-end`
  - Hover range states are only active when not overlapping with actual selected range
  - Enables distinct styling for hover preview vs actual selection in range mode

### Patch Changes

- [`78dd066`](https://github.com/chakra-ui/zag/commit/78dd066b2feda69d1f759e46b3cd099d2d2560e8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix date comparison issues when time components are involved

  This change resolves critical issues with date comparison operations when different date types (`CalendarDate`,
  `CalendarDateTime`, `ZonedDateTime`) are mixed, particularly in scenarios involving time components.
  - Convert `now(timeZone)` result to `CalendarDate` to ensure consistent date types without time components across all
    date range preset operations
  - Update `constrainValue` function to normalize all input dates to `CalendarDate` before comparison, preventing
    time-component comparison issues
  - Remove redundant date type conversion in `getMonthFormatter` for cleaner, more efficient code

- Updated dependencies [[`78dd066`](https://github.com/chakra-ui/zag/commit/78dd066b2feda69d1f759e46b3cd099d2d2560e8)]:
  - @zag-js/date-utils@1.20.0
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dismissable@1.20.0
  - @zag-js/dom-query@1.20.0
  - @zag-js/live-region@1.20.0
  - @zag-js/popper@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/date-utils@1.19.0
  - @zag-js/dismissable@1.19.0
  - @zag-js/dom-query@1.19.0
  - @zag-js/live-region@1.19.0
  - @zag-js/popper@1.19.0

## 1.18.5

### Patch Changes

- [`59a7bfb`](https://github.com/chakra-ui/zag/commit/59a7bfb7215b4c9d13d11487f50ad852cd8347a9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue destructuring returned api could throw an ESLint
  `unbound-method` warning

- Updated dependencies [[`218ab81`](https://github.com/chakra-ui/zag/commit/218ab81e6453356a3bbd5e5eb612d9b671f84323)]:
  - @zag-js/popper@1.18.5
  - @zag-js/anatomy@1.18.5
  - @zag-js/core@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/utils@1.18.5
  - @zag-js/date-utils@1.18.5
  - @zag-js/dismissable@1.18.5
  - @zag-js/dom-query@1.18.5
  - @zag-js/live-region@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/date-utils@1.18.4
  - @zag-js/dismissable@1.18.4
  - @zag-js/dom-query@1.18.4
  - @zag-js/live-region@1.18.4
  - @zag-js/popper@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/date-utils@1.18.3
  - @zag-js/dismissable@1.18.3
  - @zag-js/dom-query@1.18.3
  - @zag-js/live-region@1.18.3
  - @zag-js/popper@1.18.3

## 1.18.2

### Patch Changes

- [`8c9e6b3`](https://github.com/chakra-ui/zag/commit/8c9e6b329e8af1a380c266b18034e373e1c060a3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `focusedValue` could not be fully controlled.

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/dismissable@1.18.2
  - @zag-js/popper@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/date-utils@1.18.2
  - @zag-js/dom-query@1.18.2
  - @zag-js/live-region@1.18.2

## 1.18.1

### Patch Changes

- [#2563](https://github.com/chakra-ui/zag/pull/2563)
  [`55b4854`](https://github.com/chakra-ui/zag/commit/55b4854a8b0876938f0f6d81bd5281b7d144c779) Thanks
  [@devpla](https://github.com/devpla)! - Fix issue where datepicker errors when setting `selectionMode=range` and
  `minView=year`

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/date-utils@1.18.1
  - @zag-js/dismissable@1.18.1
  - @zag-js/dom-query@1.18.1
  - @zag-js/live-region@1.18.1
  - @zag-js/popper@1.18.1

## 1.18.0

### Minor Changes

- [`6614056`](https://github.com/chakra-ui/zag/commit/6614056a9a67eb8a34a645f392b8de55f5c5e8b5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `inline` prop to render the date calendar inline.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/date-utils@1.18.0
  - @zag-js/dismissable@1.18.0
  - @zag-js/dom-query@1.18.0
  - @zag-js/live-region@1.18.0
  - @zag-js/popper@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/date-utils@1.17.4
  - @zag-js/dismissable@1.17.4
  - @zag-js/dom-query@1.17.4
  - @zag-js/live-region@1.17.4
  - @zag-js/popper@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/date-utils@1.17.3
  - @zag-js/dismissable@1.17.3
  - @zag-js/dom-query@1.17.3
  - @zag-js/live-region@1.17.3
  - @zag-js/popper@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/date-utils@1.17.2
  - @zag-js/dismissable@1.17.2
  - @zag-js/dom-query@1.17.2
  - @zag-js/live-region@1.17.2
  - @zag-js/popper@1.17.2

## 1.17.1

### Patch Changes

- [`9cedef9`](https://github.com/chakra-ui/zag/commit/9cedef94d205b312ad88c6c6bb674c2bfe33d13a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue with keyboard selection where setting unavailable date
  causes month view to behave differently from clicking with mouse.
- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/date-utils@1.17.1
  - @zag-js/dismissable@1.17.1
  - @zag-js/dom-query@1.17.1
  - @zag-js/live-region@1.17.1
  - @zag-js/popper@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/date-utils@1.17.0
  - @zag-js/dismissable@1.17.0
  - @zag-js/dom-query@1.17.0
  - @zag-js/live-region@1.17.0
  - @zag-js/popper@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/dismissable@1.16.0
  - @zag-js/popper@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/utils@1.16.0
  - @zag-js/date-utils@1.16.0
  - @zag-js/live-region@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/date-utils@1.15.7
  - @zag-js/dismissable@1.15.7
  - @zag-js/dom-query@1.15.7
  - @zag-js/live-region@1.15.7
  - @zag-js/popper@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/date-utils@1.15.6
  - @zag-js/dismissable@1.15.6
  - @zag-js/dom-query@1.15.6
  - @zag-js/live-region@1.15.6
  - @zag-js/popper@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/date-utils@1.15.5
  - @zag-js/dismissable@1.15.5
  - @zag-js/dom-query@1.15.5
  - @zag-js/live-region@1.15.5
  - @zag-js/popper@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/dismissable@1.15.4
  - @zag-js/popper@1.15.4
  - @zag-js/anatomy@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/utils@1.15.4
  - @zag-js/date-utils@1.15.4
  - @zag-js/live-region@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.3
  - @zag-js/core@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/utils@1.15.3
  - @zag-js/date-utils@1.15.3
  - @zag-js/dismissable@1.15.3
  - @zag-js/dom-query@1.15.3
  - @zag-js/live-region@1.15.3
  - @zag-js/popper@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/date-utils@1.15.2
  - @zag-js/dismissable@1.15.2
  - @zag-js/dom-query@1.15.2
  - @zag-js/live-region@1.15.2
  - @zag-js/popper@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/date-utils@1.15.1
  - @zag-js/dismissable@1.15.1
  - @zag-js/dom-query@1.15.1
  - @zag-js/live-region@1.15.1
  - @zag-js/popper@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/date-utils@1.15.0
  - @zag-js/dismissable@1.15.0
  - @zag-js/dom-query@1.15.0
  - @zag-js/live-region@1.15.0
  - @zag-js/popper@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/date-utils@1.14.0
  - @zag-js/dismissable@1.14.0
  - @zag-js/dom-query@1.14.0
  - @zag-js/live-region@1.14.0
  - @zag-js/popper@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/date-utils@1.13.1
  - @zag-js/dismissable@1.13.1
  - @zag-js/dom-query@1.13.1
  - @zag-js/live-region@1.13.1
  - @zag-js/popper@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/date-utils@1.13.0
  - @zag-js/dismissable@1.13.0
  - @zag-js/dom-query@1.13.0
  - @zag-js/live-region@1.13.0
  - @zag-js/popper@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/date-utils@1.12.4
  - @zag-js/dismissable@1.12.4
  - @zag-js/dom-query@1.12.4
  - @zag-js/live-region@1.12.4
  - @zag-js/popper@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/date-utils@1.12.3
  - @zag-js/dismissable@1.12.3
  - @zag-js/dom-query@1.12.3
  - @zag-js/live-region@1.12.3
  - @zag-js/popper@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/date-utils@1.12.2
  - @zag-js/dismissable@1.12.2
  - @zag-js/dom-query@1.12.2
  - @zag-js/live-region@1.12.2
  - @zag-js/popper@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/date-utils@1.12.1
  - @zag-js/dismissable@1.12.1
  - @zag-js/dom-query@1.12.1
  - @zag-js/live-region@1.12.1
  - @zag-js/popper@1.12.1

## 1.12.0

### Minor Changes

- [`0447904`](https://github.com/chakra-ui/zag/commit/044790437e88dd07183881396e64de75b590f9a3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `outsideDaySelectable` prop to allow selecting
  days outside the current month (on the same visible date range)

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/date-utils@1.12.0
  - @zag-js/dismissable@1.12.0
  - @zag-js/dom-query@1.12.0
  - @zag-js/live-region@1.12.0
  - @zag-js/popper@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/date-utils@1.11.0
  - @zag-js/dismissable@1.11.0
  - @zag-js/dom-query@1.11.0
  - @zag-js/live-region@1.11.0
  - @zag-js/popper@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/date-utils@1.10.0
  - @zag-js/dismissable@1.10.0
  - @zag-js/dom-query@1.10.0
  - @zag-js/live-region@1.10.0
  - @zag-js/popper@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/date-utils@1.9.3
  - @zag-js/dismissable@1.9.3
  - @zag-js/dom-query@1.9.3
  - @zag-js/live-region@1.9.3
  - @zag-js/popper@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/date-utils@1.9.2
  - @zag-js/dismissable@1.9.2
  - @zag-js/dom-query@1.9.2
  - @zag-js/live-region@1.9.2
  - @zag-js/popper@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/date-utils@1.9.1
  - @zag-js/dismissable@1.9.1
  - @zag-js/dom-query@1.9.1
  - @zag-js/live-region@1.9.1
  - @zag-js/popper@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/date-utils@1.9.0
  - @zag-js/dismissable@1.9.0
  - @zag-js/dom-query@1.9.0
  - @zag-js/live-region@1.9.0
  - @zag-js/popper@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/dismissable@1.8.2
  - @zag-js/popper@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/utils@1.8.2
  - @zag-js/date-utils@1.8.2
  - @zag-js/live-region@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/dismissable@1.8.1
  - @zag-js/popper@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/utils@1.8.1
  - @zag-js/date-utils@1.8.1
  - @zag-js/live-region@1.8.1

## 1.8.0

### Patch Changes

- [`5753030`](https://github.com/chakra-ui/zag/commit/5753030c79be340dbd77294e29eb3a10a1cb7eca) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where datepicker throws error when navigating month
  view.
  - Fix issue where range selection doesn't reset correctly when clicking the same start date.
- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/core@1.8.0
  - @zag-js/dismissable@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/date-utils@1.8.0
  - @zag-js/dom-query@1.8.0
  - @zag-js/live-region@1.8.0
  - @zag-js/popper@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/date-utils@1.7.0
  - @zag-js/dismissable@1.7.0
  - @zag-js/dom-query@1.7.0
  - @zag-js/live-region@1.7.0
  - @zag-js/popper@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/date-utils@1.6.2
  - @zag-js/dismissable@1.6.2
  - @zag-js/dom-query@1.6.2
  - @zag-js/live-region@1.6.2
  - @zag-js/popper@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/date-utils@1.6.1
  - @zag-js/dismissable@1.6.1
  - @zag-js/dom-query@1.6.1
  - @zag-js/live-region@1.6.1
  - @zag-js/popper@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/date-utils@1.6.0
  - @zag-js/dismissable@1.6.0
  - @zag-js/dom-query@1.6.0
  - @zag-js/live-region@1.6.0
  - @zag-js/popper@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/date-utils@1.5.0
  - @zag-js/dismissable@1.5.0
  - @zag-js/dom-query@1.5.0
  - @zag-js/live-region@1.5.0
  - @zag-js/popper@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/date-utils@1.4.2
  - @zag-js/dismissable@1.4.2
  - @zag-js/dom-query@1.4.2
  - @zag-js/live-region@1.4.2
  - @zag-js/popper@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/date-utils@1.4.1
  - @zag-js/dismissable@1.4.1
  - @zag-js/dom-query@1.4.1
  - @zag-js/live-region@1.4.1
  - @zag-js/popper@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/date-utils@1.4.0
  - @zag-js/dismissable@1.4.0
  - @zag-js/dom-query@1.4.0
  - @zag-js/live-region@1.4.0
  - @zag-js/popper@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/dismissable@1.3.3
  - @zag-js/popper@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/date-utils@1.3.3
  - @zag-js/dom-query@1.3.3
  - @zag-js/live-region@1.3.3

## 1.3.2

### Patch Changes

- [`f988feb`](https://github.com/chakra-ui/zag/commit/f988febe09246dbb7c8a1e8d33e83b29c258b574) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where Svelte throws a `state_unsafe_mutation` error when
  controlling the datepicker range mode.

- [`db63d0b`](https://github.com/chakra-ui/zag/commit/db63d0b6e8eb030f60b2578e88cfcd226bfa2ccc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Prevent stale closure in `api.setOpen(...)` methods

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/date-utils@1.3.2
  - @zag-js/dismissable@1.3.2
  - @zag-js/dom-query@1.3.2
  - @zag-js/live-region@1.3.2
  - @zag-js/popper@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/date-utils@1.3.1
  - @zag-js/dismissable@1.3.1
  - @zag-js/dom-query@1.3.1
  - @zag-js/live-region@1.3.1
  - @zag-js/popper@1.3.1

## 1.3.0

### Patch Changes

- [`4aae066`](https://github.com/chakra-ui/zag/commit/4aae066082dd5495493273583e7316d512740cde) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for `api.getViewProps`.
  - Add `visibleRangeText` property to `api.offset()` return value.
- Updated dependencies [[`4aae066`](https://github.com/chakra-ui/zag/commit/4aae066082dd5495493273583e7316d512740cde)]:
  - @zag-js/date-utils@1.3.0
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dismissable@1.3.0
  - @zag-js/dom-query@1.3.0
  - @zag-js/live-region@1.3.0
  - @zag-js/popper@1.3.0

## 1.2.1

### Patch Changes

- [`870743f`](https://github.com/chakra-ui/zag/commit/870743f808f907bff36efc686b70412d9b69f500) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `onValueChange` doesn't get called when value is
  cleared

- Updated dependencies []:
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/date-utils@1.2.1
  - @zag-js/dismissable@1.2.1
  - @zag-js/dom-query@1.2.1
  - @zag-js/live-region@1.2.1
  - @zag-js/popper@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/date-utils@1.2.0
  - @zag-js/dismissable@1.2.0
  - @zag-js/dom-query@1.2.0
  - @zag-js/live-region@1.2.0
  - @zag-js/popper@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/date-utils@1.1.0
  - @zag-js/dismissable@1.1.0
  - @zag-js/dom-query@1.1.0
  - @zag-js/live-region@1.1.0
  - @zag-js/popper@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/date-utils@1.0.2
  - @zag-js/dismissable@1.0.2
  - @zag-js/dom-query@1.0.2
  - @zag-js/live-region@1.0.2
  - @zag-js/popper@1.0.2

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
  - @zag-js/utils@1.0.1
  - @zag-js/date-utils@1.0.1
  - @zag-js/dismissable@1.0.1
  - @zag-js/dom-query@1.0.1
  - @zag-js/live-region@1.0.1
  - @zag-js/popper@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/date-utils@1.0.0
  - @zag-js/dismissable@1.0.0
  - @zag-js/dom-query@1.0.0
  - @zag-js/live-region@1.0.0
  - @zag-js/popper@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies [[`7519355`](https://github.com/chakra-ui/zag/commit/7519355cca15c10c90f47c30aaa3e8041b7089e8)]:
  - @zag-js/dismissable@0.82.2
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/date-utils@0.82.2
  - @zag-js/dom-query@0.82.2
  - @zag-js/live-region@0.82.2
  - @zag-js/popper@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/date-utils@0.82.1
  - @zag-js/dismissable@0.82.1
  - @zag-js/dom-query@0.82.1
  - @zag-js/live-region@0.82.1
  - @zag-js/popper@0.82.1

## 0.82.0

### Minor Changes

- [`c4eb308`](https://github.com/chakra-ui/zag/commit/c4eb30878405fccef1ba05e947470dacc1368adc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for `minView` and `maxView` to provide better
  control of the datepicker views. This makes it easier to build month and year only pickers.
  - Add new `parse` method to parse the input value and return a valid date. This should be paired with the `format`
    option to provide a better user experience.
  - Add `locale` and `timeZone` to the `format` method.
  - Add support for `placeholder` context property to customize the input placeholder text.
  - Fix issue where entering very large invalid dates in the input field would cause the datepicker to crash.
  - Fix issue in year view, where user is unable to select year when `min` and `max` dates are less than 1 year and
    overlap 2 unique years

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/date-utils@0.82.0
  - @zag-js/dismissable@0.82.0
  - @zag-js/dom-query@0.82.0
  - @zag-js/live-region@0.82.0
  - @zag-js/popper@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/dismissable@0.81.2
  - @zag-js/popper@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/utils@0.81.2
  - @zag-js/date-utils@0.81.2
  - @zag-js/live-region@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/date-utils@0.81.1
  - @zag-js/dismissable@0.81.1
  - @zag-js/dom-query@0.81.1
  - @zag-js/form-utils@0.81.1
  - @zag-js/live-region@0.81.1
  - @zag-js/popper@0.81.1

## 0.81.0

### Patch Changes

- [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor and streamline packages

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0
  - @zag-js/dismissable@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/popper@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/utils@0.81.0
  - @zag-js/date-utils@0.81.0
  - @zag-js/form-utils@0.81.0
  - @zag-js/live-region@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/dismissable@0.80.0
  - @zag-js/dom-event@0.80.0
  - @zag-js/popper@0.80.0
  - @zag-js/text-selection@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/utils@0.80.0
  - @zag-js/date-utils@0.80.0
  - @zag-js/form-utils@0.80.0
  - @zag-js/live-region@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies [[`5fa08c5`](https://github.com/chakra-ui/zag/commit/5fa08c5f8894d6b23570fcd9e2c7bc1ca3d50f01)]:
  - @zag-js/popper@0.79.3
  - @zag-js/dismissable@0.79.3
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/date-utils@0.79.3
  - @zag-js/dom-event@0.79.3
  - @zag-js/dom-query@0.79.3
  - @zag-js/form-utils@0.79.3
  - @zag-js/live-region@0.79.3
  - @zag-js/text-selection@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/dom-query@0.79.2
  - @zag-js/dismissable@0.79.2
  - @zag-js/dom-event@0.79.2
  - @zag-js/popper@0.79.2
  - @zag-js/text-selection@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/utils@0.79.2
  - @zag-js/date-utils@0.79.2
  - @zag-js/form-utils@0.79.2
  - @zag-js/live-region@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/date-utils@0.79.1
  - @zag-js/dismissable@0.79.1
  - @zag-js/dom-event@0.79.1
  - @zag-js/dom-query@0.79.1
  - @zag-js/form-utils@0.79.1
  - @zag-js/live-region@0.79.1
  - @zag-js/popper@0.79.1
  - @zag-js/text-selection@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/date-utils@0.79.0
  - @zag-js/dismissable@0.79.0
  - @zag-js/dom-event@0.79.0
  - @zag-js/dom-query@0.79.0
  - @zag-js/form-utils@0.79.0
  - @zag-js/live-region@0.79.0
  - @zag-js/popper@0.79.0
  - @zag-js/text-selection@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/date-utils@0.78.3
  - @zag-js/dismissable@0.78.3
  - @zag-js/dom-event@0.78.3
  - @zag-js/dom-query@0.78.3
  - @zag-js/form-utils@0.78.3
  - @zag-js/live-region@0.78.3
  - @zag-js/popper@0.78.3
  - @zag-js/text-selection@0.78.3

## 0.78.2

### Patch Changes

- [`8cf698e`](https://github.com/chakra-ui/zag/commit/8cf698e20d6fc3d2fb92fe124f9cb64213090dce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove unimplemented `modal` prop in datepicker

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/dismissable@0.78.2
  - @zag-js/dom-event@0.78.2
  - @zag-js/popper@0.78.2
  - @zag-js/text-selection@0.78.2
  - @zag-js/anatomy@0.78.2
  - @zag-js/core@0.78.2
  - @zag-js/types@0.78.2
  - @zag-js/utils@0.78.2
  - @zag-js/date-utils@0.78.2
  - @zag-js/form-utils@0.78.2
  - @zag-js/live-region@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.1
  - @zag-js/core@0.78.1
  - @zag-js/types@0.78.1
  - @zag-js/utils@0.78.1
  - @zag-js/date-utils@0.78.1
  - @zag-js/dismissable@0.78.1
  - @zag-js/dom-event@0.78.1
  - @zag-js/dom-query@0.78.1
  - @zag-js/form-utils@0.78.1
  - @zag-js/live-region@0.78.1
  - @zag-js/popper@0.78.1
  - @zag-js/text-selection@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/date-utils@0.78.0
  - @zag-js/dismissable@0.78.0
  - @zag-js/dom-event@0.78.0
  - @zag-js/dom-query@0.78.0
  - @zag-js/form-utils@0.78.0
  - @zag-js/live-region@0.78.0
  - @zag-js/popper@0.78.0
  - @zag-js/text-selection@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/date-utils@0.77.1
  - @zag-js/dismissable@0.77.1
  - @zag-js/dom-event@0.77.1
  - @zag-js/dom-query@0.77.1
  - @zag-js/form-utils@0.77.1
  - @zag-js/live-region@0.77.1
  - @zag-js/popper@0.77.1
  - @zag-js/text-selection@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
  - @zag-js/dismissable@0.77.0
  - @zag-js/dom-event@0.77.0
  - @zag-js/popper@0.77.0
  - @zag-js/text-selection@0.77.0
  - @zag-js/core@0.77.0
  - @zag-js/anatomy@0.77.0
  - @zag-js/types@0.77.0
  - @zag-js/date-utils@0.77.0
  - @zag-js/form-utils@0.77.0
  - @zag-js/live-region@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.76.0
  - @zag-js/core@0.76.0
  - @zag-js/types@0.76.0
  - @zag-js/utils@0.76.0
  - @zag-js/date-utils@0.76.0
  - @zag-js/dismissable@0.76.0
  - @zag-js/dom-event@0.76.0
  - @zag-js/dom-query@0.76.0
  - @zag-js/form-utils@0.76.0
  - @zag-js/live-region@0.76.0
  - @zag-js/popper@0.76.0
  - @zag-js/text-selection@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/date-utils@0.75.0
  - @zag-js/dismissable@0.75.0
  - @zag-js/dom-event@0.75.0
  - @zag-js/dom-query@0.75.0
  - @zag-js/form-utils@0.75.0
  - @zag-js/live-region@0.75.0
  - @zag-js/popper@0.75.0
  - @zag-js/text-selection@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/date-utils@0.74.2
  - @zag-js/dismissable@0.74.2
  - @zag-js/dom-event@0.74.2
  - @zag-js/dom-query@0.74.2
  - @zag-js/form-utils@0.74.2
  - @zag-js/live-region@0.74.2
  - @zag-js/popper@0.74.2
  - @zag-js/text-selection@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies [[`a4b4cdb`](https://github.com/chakra-ui/zag/commit/a4b4cdbad37a1d935c248c15075ed0dd5ed56aed)]:
  - @zag-js/date-utils@0.74.1
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dismissable@0.74.1
  - @zag-js/dom-event@0.74.1
  - @zag-js/dom-query@0.74.1
  - @zag-js/form-utils@0.74.1
  - @zag-js/live-region@0.74.1
  - @zag-js/popper@0.74.1
  - @zag-js/text-selection@0.74.1

## 0.74.0

### Minor Changes

- [`a95011e`](https://github.com/chakra-ui/zag/commit/a95011ed3ddeeb81846ada7f6a8b40a545bed1c8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Move `@internationalized/date` to peer dependency to prevent
  mismatching type errors.

### Patch Changes

- [`89b83b8`](https://github.com/chakra-ui/zag/commit/89b83b8bbe9e0426ef760a2d4547d9b6f2a045d9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue in date range picker where clicking a preset trigger and
  blurring the input resets the value incorrectly.

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/date-utils@0.74.0
  - @zag-js/dismissable@0.74.0
  - @zag-js/dom-event@0.74.0
  - @zag-js/dom-query@0.74.0
  - @zag-js/form-utils@0.74.0
  - @zag-js/live-region@0.74.0
  - @zag-js/popper@0.74.0
  - @zag-js/text-selection@0.74.0

## 0.73.1

### Patch Changes

- [`f0af8d1`](https://github.com/chakra-ui/zag/commit/f0af8d130742e9e824f7532097fbf2781320f7f9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `getYearsGrid` returned an incorrect year grid.

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/date-utils@0.73.1
  - @zag-js/dismissable@0.73.1
  - @zag-js/dom-event@0.73.1
  - @zag-js/dom-query@0.73.1
  - @zag-js/form-utils@0.73.1
  - @zag-js/live-region@0.73.1
  - @zag-js/popper@0.73.1
  - @zag-js/text-selection@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.73.0
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/date-utils@0.73.0
  - @zag-js/dom-event@0.73.0
  - @zag-js/dom-query@0.73.0
  - @zag-js/form-utils@0.73.0
  - @zag-js/live-region@0.73.0
  - @zag-js/popper@0.73.0
  - @zag-js/text-selection@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/date-utils@0.72.0
  - @zag-js/dismissable@0.72.0
  - @zag-js/dom-event@0.72.0
  - @zag-js/dom-query@0.72.0
  - @zag-js/form-utils@0.72.0
  - @zag-js/live-region@0.72.0
  - @zag-js/popper@0.72.0
  - @zag-js/text-selection@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- [`6265970`](https://github.com/chakra-ui/zag/commit/62659705d55391af4763159721fe8f908679210a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where date picker could close when composed in a dialog
  or popover.

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/anatomy@0.71.0
  - @zag-js/types@0.71.0
  - @zag-js/utils@0.71.0
  - @zag-js/date-utils@0.71.0
  - @zag-js/dismissable@0.71.0
  - @zag-js/dom-event@0.71.0
  - @zag-js/dom-query@0.71.0
  - @zag-js/form-utils@0.71.0
  - @zag-js/live-region@0.71.0
  - @zag-js/popper@0.71.0
  - @zag-js/text-selection@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/date-utils@0.70.0
  - @zag-js/dismissable@0.70.0
  - @zag-js/dom-event@0.70.0
  - @zag-js/dom-query@0.70.0
  - @zag-js/form-utils@0.70.0
  - @zag-js/live-region@0.70.0
  - @zag-js/popper@0.70.0
  - @zag-js/text-selection@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-event@0.69.0
  - @zag-js/dom-query@0.69.0
  - @zag-js/dismissable@0.69.0
  - @zag-js/popper@0.69.0
  - @zag-js/text-selection@0.69.0
  - @zag-js/anatomy@0.69.0
  - @zag-js/core@0.69.0
  - @zag-js/types@0.69.0
  - @zag-js/utils@0.69.0
  - @zag-js/date-utils@0.69.0
  - @zag-js/form-utils@0.69.0
  - @zag-js/live-region@0.69.0

## 0.68.1

### Patch Changes

- [`a73bd8f`](https://github.com/chakra-ui/zag/commit/a73bd8fc2d69c97ae0d9fcbaaffbca9063231ead) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue in Vue.js where input value could not be changed by
  typing.
  - Fix issue where setting controlled `min` and `max` values throws an error.
- Updated dependencies [[`16cde4d`](https://github.com/chakra-ui/zag/commit/16cde4dcf48a6e9bf300edc23c115ff09534ffd2)]:
  - @zag-js/date-utils@0.68.1
  - @zag-js/anatomy@0.68.1
  - @zag-js/core@0.68.1
  - @zag-js/types@0.68.1
  - @zag-js/utils@0.68.1
  - @zag-js/dismissable@0.68.1
  - @zag-js/dom-event@0.68.1
  - @zag-js/dom-query@0.68.1
  - @zag-js/form-utils@0.68.1
  - @zag-js/live-region@0.68.1
  - @zag-js/popper@0.68.1
  - @zag-js/text-selection@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies [[`74d1848`](https://github.com/chakra-ui/zag/commit/74d18489fb64d53539fc62e5cfce7c5906720254)]:
  - @zag-js/popper@0.68.0
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/date-utils@0.68.0
  - @zag-js/dismissable@0.68.0
  - @zag-js/dom-event@0.68.0
  - @zag-js/dom-query@0.68.0
  - @zag-js/form-utils@0.68.0
  - @zag-js/live-region@0.68.0
  - @zag-js/text-selection@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies [[`b2e9a6e`](https://github.com/chakra-ui/zag/commit/b2e9a6e8255799b164a2ec26b813159167a714ca)]:
  - @zag-js/date-utils@0.67.0
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dismissable@0.67.0
  - @zag-js/dom-event@0.67.0
  - @zag-js/dom-query@0.67.0
  - @zag-js/form-utils@0.67.0
  - @zag-js/live-region@0.67.0
  - @zag-js/popper@0.67.0
  - @zag-js/text-selection@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/date-utils@0.66.1
  - @zag-js/dismissable@0.66.1
  - @zag-js/dom-event@0.66.1
  - @zag-js/dom-query@0.66.1
  - @zag-js/form-utils@0.66.1
  - @zag-js/live-region@0.66.1
  - @zag-js/popper@0.66.1
  - @zag-js/text-selection@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies [[`54094ab`](https://github.com/chakra-ui/zag/commit/54094ab5005301b1f00ce062a7298b2399fa2b31)]:
  - @zag-js/popper@0.66.0
  - @zag-js/dismissable@0.66.0
  - @zag-js/anatomy@0.66.0
  - @zag-js/core@0.66.0
  - @zag-js/types@0.66.0
  - @zag-js/utils@0.66.0
  - @zag-js/date-utils@0.66.0
  - @zag-js/dom-event@0.66.0
  - @zag-js/dom-query@0.66.0
  - @zag-js/form-utils@0.66.0
  - @zag-js/live-region@0.66.0
  - @zag-js/text-selection@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.1
  - @zag-js/core@0.65.1
  - @zag-js/types@0.65.1
  - @zag-js/utils@0.65.1
  - @zag-js/date-utils@0.65.1
  - @zag-js/dismissable@0.65.1
  - @zag-js/dom-event@0.65.1
  - @zag-js/dom-query@0.65.1
  - @zag-js/form-utils@0.65.1
  - @zag-js/live-region@0.65.1
  - @zag-js/popper@0.65.1
  - @zag-js/text-selection@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/date-utils@0.65.0
  - @zag-js/dismissable@0.65.0
  - @zag-js/dom-event@0.65.0
  - @zag-js/dom-query@0.65.0
  - @zag-js/form-utils@0.65.0
  - @zag-js/live-region@0.65.0
  - @zag-js/popper@0.65.0
  - @zag-js/text-selection@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/date-utils@0.64.0
  - @zag-js/dismissable@0.64.0
  - @zag-js/dom-event@0.64.0
  - @zag-js/dom-query@0.64.0
  - @zag-js/form-utils@0.64.0
  - @zag-js/live-region@0.64.0
  - @zag-js/popper@0.64.0
  - @zag-js/text-selection@0.64.0

## 0.63.0

### Minor Changes

- [`be4490b`](https://github.com/chakra-ui/zag/commit/be4490b04bca7ee837d3d7f52f4b35e251945227) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where selected date doesn't reflect in input when you
  click trigger then focus input
  - Fix SSR issue when using `getPresetTrigger`
  - Add support for `index` in `getLabelProps`

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/dismissable@0.63.0
  - @zag-js/dom-event@0.63.0
  - @zag-js/popper@0.63.0
  - @zag-js/text-selection@0.63.0
  - @zag-js/anatomy@0.63.0
  - @zag-js/core@0.63.0
  - @zag-js/types@0.63.0
  - @zag-js/utils@0.63.0
  - @zag-js/date-utils@0.63.0
  - @zag-js/form-utils@0.63.0
  - @zag-js/live-region@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/anatomy@0.62.1
  - @zag-js/types@0.62.1
  - @zag-js/utils@0.62.1
  - @zag-js/date-utils@0.62.1
  - @zag-js/dismissable@0.62.1
  - @zag-js/dom-event@0.62.1
  - @zag-js/dom-query@0.62.1
  - @zag-js/form-utils@0.62.1
  - @zag-js/live-region@0.62.1
  - @zag-js/popper@0.62.1
  - @zag-js/text-selection@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/date-utils@0.62.0
  - @zag-js/dismissable@0.62.0
  - @zag-js/dom-event@0.62.0
  - @zag-js/dom-query@0.62.0
  - @zag-js/form-utils@0.62.0
  - @zag-js/live-region@0.62.0
  - @zag-js/popper@0.62.0
  - @zag-js/text-selection@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/date-utils@0.61.1
  - @zag-js/dismissable@0.61.1
  - @zag-js/dom-event@0.61.1
  - @zag-js/dom-query@0.61.1
  - @zag-js/form-utils@0.61.1
  - @zag-js/live-region@0.61.1
  - @zag-js/popper@0.61.1
  - @zag-js/text-selection@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/date-utils@0.61.0
  - @zag-js/dismissable@0.61.0
  - @zag-js/dom-event@0.61.0
  - @zag-js/dom-query@0.61.0
  - @zag-js/form-utils@0.61.0
  - @zag-js/live-region@0.61.0
  - @zag-js/popper@0.61.0
  - @zag-js/text-selection@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/date-utils@0.60.0
  - @zag-js/dismissable@0.60.0
  - @zag-js/dom-event@0.60.0
  - @zag-js/dom-query@0.60.0
  - @zag-js/form-utils@0.60.0
  - @zag-js/live-region@0.60.0
  - @zag-js/popper@0.60.0
  - @zag-js/text-selection@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/date-utils@0.59.0
  - @zag-js/dismissable@0.59.0
  - @zag-js/dom-event@0.59.0
  - @zag-js/dom-query@0.59.0
  - @zag-js/form-utils@0.59.0
  - @zag-js/live-region@0.59.0
  - @zag-js/popper@0.59.0
  - @zag-js/text-selection@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/date-utils@0.58.3
  - @zag-js/dismissable@0.58.3
  - @zag-js/dom-event@0.58.3
  - @zag-js/dom-query@0.58.3
  - @zag-js/form-utils@0.58.3
  - @zag-js/live-region@0.58.3
  - @zag-js/popper@0.58.3
  - @zag-js/text-selection@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/date-utils@0.58.2
  - @zag-js/dismissable@0.58.2
  - @zag-js/dom-event@0.58.2
  - @zag-js/dom-query@0.58.2
  - @zag-js/form-utils@0.58.2
  - @zag-js/live-region@0.58.2
  - @zag-js/popper@0.58.2
  - @zag-js/text-selection@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/date-utils@0.58.1
  - @zag-js/dismissable@0.58.1
  - @zag-js/dom-event@0.58.1
  - @zag-js/dom-query@0.58.1
  - @zag-js/form-utils@0.58.1
  - @zag-js/live-region@0.58.1
  - @zag-js/popper@0.58.1
  - @zag-js/text-selection@0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

- [`82c0aef`](https://github.com/chakra-ui/zag/commit/82c0aef542d20c55a3ca7e63a753060c88005a59) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for customizing date picker accessibility labels

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/dismissable@0.58.0
  - @zag-js/dom-event@0.58.0
  - @zag-js/popper@0.58.0
  - @zag-js/text-selection@0.58.0
  - @zag-js/anatomy@0.58.0
  - @zag-js/core@0.58.0
  - @zag-js/types@0.58.0
  - @zag-js/utils@0.58.0
  - @zag-js/date-utils@0.58.0
  - @zag-js/form-utils@0.58.0
  - @zag-js/live-region@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.57.0
  - @zag-js/anatomy@0.57.0
  - @zag-js/core@0.57.0
  - @zag-js/types@0.57.0
  - @zag-js/utils@0.57.0
  - @zag-js/date-utils@0.57.0
  - @zag-js/dom-event@0.57.0
  - @zag-js/dom-query@0.57.0
  - @zag-js/form-utils@0.57.0
  - @zag-js/live-region@0.57.0
  - @zag-js/popper@0.57.0
  - @zag-js/text-selection@0.57.0

## 0.56.1

### Patch Changes

- [`09189fb`](https://github.com/chakra-ui/zag/commit/09189fbdc9a885ec4dfab46be1ce7263c74c5e29) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure consistent handling of `readOnly` and `disabled` context
  properties

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/date-utils@0.56.1
  - @zag-js/dismissable@0.56.1
  - @zag-js/dom-event@0.56.1
  - @zag-js/dom-query@0.56.1
  - @zag-js/form-utils@0.56.1
  - @zag-js/live-region@0.56.1
  - @zag-js/popper@0.56.1
  - @zag-js/text-selection@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/date-utils@0.56.0
  - @zag-js/dismissable@0.56.0
  - @zag-js/dom-event@0.56.0
  - @zag-js/dom-query@0.56.0
  - @zag-js/form-utils@0.56.0
  - @zag-js/live-region@0.56.0
  - @zag-js/popper@0.56.0
  - @zag-js/text-selection@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/date-utils@0.55.0
  - @zag-js/dismissable@0.55.0
  - @zag-js/dom-event@0.55.0
  - @zag-js/dom-query@0.55.0
  - @zag-js/form-utils@0.55.0
  - @zag-js/live-region@0.55.0
  - @zag-js/popper@0.55.0
  - @zag-js/text-selection@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/date-utils@0.54.0
  - @zag-js/dismissable@0.54.0
  - @zag-js/dom-event@0.54.0
  - @zag-js/dom-query@0.54.0
  - @zag-js/form-utils@0.54.0
  - @zag-js/live-region@0.54.0
  - @zag-js/popper@0.54.0
  - @zag-js/text-selection@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/date-utils@0.53.0
  - @zag-js/dismissable@0.53.0
  - @zag-js/dom-event@0.53.0
  - @zag-js/dom-query@0.53.0
  - @zag-js/form-utils@0.53.0
  - @zag-js/live-region@0.53.0
  - @zag-js/popper@0.53.0
  - @zag-js/text-selection@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/date-utils@0.52.0
  - @zag-js/dismissable@0.52.0
  - @zag-js/dom-event@0.52.0
  - @zag-js/dom-query@0.52.0
  - @zag-js/form-utils@0.52.0
  - @zag-js/live-region@0.52.0
  - @zag-js/popper@0.52.0
  - @zag-js/text-selection@0.52.0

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
  - @zag-js/dismissable@0.51.2
  - @zag-js/popper@0.51.2
  - @zag-js/text-selection@0.51.2
  - @zag-js/anatomy@0.51.2
  - @zag-js/types@0.51.2
  - @zag-js/utils@0.51.2
  - @zag-js/date-utils@0.51.2
  - @zag-js/form-utils@0.51.2
  - @zag-js/live-region@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.1
  - @zag-js/core@0.51.1
  - @zag-js/types@0.51.1
  - @zag-js/utils@0.51.1
  - @zag-js/date-utils@0.51.1
  - @zag-js/dismissable@0.51.1
  - @zag-js/dom-event@0.51.1
  - @zag-js/dom-query@0.51.1
  - @zag-js/form-utils@0.51.1
  - @zag-js/live-region@0.51.1
  - @zag-js/popper@0.51.1
  - @zag-js/text-selection@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/date-utils@0.51.0
  - @zag-js/dismissable@0.51.0
  - @zag-js/dom-event@0.51.0
  - @zag-js/dom-query@0.51.0
  - @zag-js/form-utils@0.51.0
  - @zag-js/live-region@0.51.0
  - @zag-js/popper@0.51.0
  - @zag-js/text-selection@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies [[`6784564`](https://github.com/chakra-ui/zag/commit/678456443f1ae958bb93bee8448e04a4ff2ce238)]:
  - @zag-js/popper@0.50.0
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/date-utils@0.50.0
  - @zag-js/dismissable@0.50.0
  - @zag-js/dom-event@0.50.0
  - @zag-js/dom-query@0.50.0
  - @zag-js/form-utils@0.50.0
  - @zag-js/live-region@0.50.0
  - @zag-js/text-selection@0.50.0

## 0.49.0

### Minor Changes

- [`9b379db`](https://github.com/chakra-ui/zag/commit/9b379db27efa01207772551d95995a28d9ad206f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `data-docused` to `data-focus` for consistency

### Patch Changes

- [`9a2159a`](https://github.com/chakra-ui/zag/commit/9a2159ac17d6c01320558e22b8e9ecbecfffff6b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where date picker content doesn't register as a
  dismissable when lazy mounted.

- [`21eab4d`](https://github.com/chakra-ui/zag/commit/21eab4d8af702153d5b00c3ab80bb2532de2e71f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where changing focused value doesn't update the date
  picker's visible range

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/date-utils@0.49.0
  - @zag-js/dismissable@0.49.0
  - @zag-js/dom-event@0.49.0
  - @zag-js/dom-query@0.49.0
  - @zag-js/form-utils@0.49.0
  - @zag-js/live-region@0.49.0
  - @zag-js/popper@0.49.0
  - @zag-js/text-selection@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/date-utils@0.48.0
  - @zag-js/dismissable@0.48.0
  - @zag-js/dom-event@0.48.0
  - @zag-js/dom-query@0.48.0
  - @zag-js/form-utils@0.48.0
  - @zag-js/live-region@0.48.0
  - @zag-js/popper@0.48.0
  - @zag-js/text-selection@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/date-utils@0.47.0
  - @zag-js/dismissable@0.47.0
  - @zag-js/dom-event@0.47.0
  - @zag-js/dom-query@0.47.0
  - @zag-js/form-utils@0.47.0
  - @zag-js/live-region@0.47.0
  - @zag-js/popper@0.47.0
  - @zag-js/text-selection@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/date-utils@0.46.0
  - @zag-js/dismissable@0.46.0
  - @zag-js/dom-event@0.46.0
  - @zag-js/dom-query@0.46.0
  - @zag-js/form-utils@0.46.0
  - @zag-js/live-region@0.46.0
  - @zag-js/popper@0.46.0
  - @zag-js/text-selection@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/date-utils@0.45.0
  - @zag-js/dismissable@0.45.0
  - @zag-js/dom-event@0.45.0
  - @zag-js/dom-query@0.45.0
  - @zag-js/form-utils@0.45.0
  - @zag-js/live-region@0.45.0
  - @zag-js/popper@0.45.0
  - @zag-js/text-selection@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/date-utils@0.44.0
  - @zag-js/dismissable@0.44.0
  - @zag-js/dom-event@0.44.0
  - @zag-js/dom-query@0.44.0
  - @zag-js/form-utils@0.44.0
  - @zag-js/live-region@0.44.0
  - @zag-js/popper@0.44.0
  - @zag-js/text-selection@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/date-utils@0.43.0
  - @zag-js/dismissable@0.43.0
  - @zag-js/dom-event@0.43.0
  - @zag-js/dom-query@0.43.0
  - @zag-js/form-utils@0.43.0
  - @zag-js/live-region@0.43.0
  - @zag-js/popper@0.43.0
  - @zag-js/text-selection@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies [[`6122eee`](https://github.com/chakra-ui/zag/commit/6122eee55632899cbaa3cb5505625a25df57f7ce)]:
  - @zag-js/dom-event@0.42.0
  - @zag-js/dismissable@0.42.0
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/date-utils@0.42.0
  - @zag-js/dom-query@0.42.0
  - @zag-js/form-utils@0.42.0
  - @zag-js/live-region@0.42.0
  - @zag-js/popper@0.42.0
  - @zag-js/text-selection@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [[`e47d60d`](https://github.com/chakra-ui/zag/commit/e47d60d2d9357eb24331d12f330d46e2f545f45d),
  [`d19851a`](https://github.com/chakra-ui/zag/commit/d19851adf36ee291b8e3284def27700864304a50)]:
  - @zag-js/dismissable@0.41.0
  - @zag-js/date-utils@0.41.0
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-event@0.41.0
  - @zag-js/dom-query@0.41.0
  - @zag-js/form-utils@0.41.0
  - @zag-js/live-region@0.41.0
  - @zag-js/popper@0.41.0
  - @zag-js/text-selection@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/date-utils@0.40.0
  - @zag-js/dismissable@0.40.0
  - @zag-js/dom-event@0.40.0
  - @zag-js/dom-query@0.40.0
  - @zag-js/form-utils@0.40.0
  - @zag-js/live-region@0.40.0
  - @zag-js/popper@0.40.0
  - @zag-js/text-selection@0.40.0

## 0.39.0

### Minor Changes

- [`6b93232`](https://github.com/chakra-ui/zag/commit/6b932324a776ab66fc34b9dc8673400b60500f1c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove unused `parse` function

### Patch Changes

- Updated dependencies [[`27f9ec0`](https://github.com/chakra-ui/zag/commit/27f9ec0812f19228921158885107ed43d559544a),
  [`565a7e4`](https://github.com/chakra-ui/zag/commit/565a7e46070edb7bb2a39ed9d065dcaee418db83)]:
  - @zag-js/dismissable@0.39.0
  - @zag-js/popper@0.39.0
  - @zag-js/anatomy@0.39.0
  - @zag-js/core@0.39.0
  - @zag-js/types@0.39.0
  - @zag-js/utils@0.39.0
  - @zag-js/date-utils@0.39.0
  - @zag-js/dom-event@0.39.0
  - @zag-js/dom-query@0.39.0
  - @zag-js/form-utils@0.39.0
  - @zag-js/live-region@0.39.0
  - @zag-js/text-selection@0.39.0

## 0.38.1

### Patch Changes

- [#1305](https://github.com/chakra-ui/zag/pull/1305)
  [`5a11b9d`](https://github.com/chakra-ui/zag/commit/5a11b9de76345a883c381489354e72acd6981f0a) Thanks
  [@colinlienard](https://github.com/colinlienard)! - fix(date-picker): next and previous aria labels

- [`ffda06f`](https://github.com/chakra-ui/zag/commit/ffda06f1c30790da1331824f5b0ad6eb86c7dad3) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Fix an issue that DatePicker does not close on click outside

- Updated dependencies []:
  - @zag-js/anatomy@0.38.1
  - @zag-js/core@0.38.1
  - @zag-js/types@0.38.1
  - @zag-js/utils@0.38.1
  - @zag-js/date-utils@0.38.1
  - @zag-js/dismissable@0.38.1
  - @zag-js/dom-event@0.38.1
  - @zag-js/dom-query@0.38.1
  - @zag-js/form-utils@0.38.1
  - @zag-js/live-region@0.38.1
  - @zag-js/popper@0.38.1
  - @zag-js/text-selection@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.0
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0
  - @zag-js/utils@0.38.0
  - @zag-js/date-utils@0.38.0
  - @zag-js/dismissable@0.38.0
  - @zag-js/dom-event@0.38.0
  - @zag-js/dom-query@0.38.0
  - @zag-js/form-utils@0.38.0
  - @zag-js/live-region@0.38.0
  - @zag-js/popper@0.38.0
  - @zag-js/text-selection@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.3
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3
  - @zag-js/utils@0.37.3
  - @zag-js/date-utils@0.37.3
  - @zag-js/dismissable@0.37.3
  - @zag-js/dom-event@0.37.3
  - @zag-js/dom-query@0.37.3
  - @zag-js/form-utils@0.37.3
  - @zag-js/live-region@0.37.3
  - @zag-js/popper@0.37.3
  - @zag-js/text-selection@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.2
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2
  - @zag-js/utils@0.37.2
  - @zag-js/date-utils@0.37.2
  - @zag-js/dismissable@0.37.2
  - @zag-js/dom-event@0.37.2
  - @zag-js/dom-query@0.37.2
  - @zag-js/form-utils@0.37.2
  - @zag-js/live-region@0.37.2
  - @zag-js/popper@0.37.2
  - @zag-js/text-selection@0.37.2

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
  - @zag-js/date-utils@0.37.1
  - @zag-js/dismissable@0.37.1
  - @zag-js/dom-event@0.37.1
  - @zag-js/dom-query@0.37.1
  - @zag-js/form-utils@0.37.1
  - @zag-js/live-region@0.37.1
  - @zag-js/popper@0.37.1
  - @zag-js/text-selection@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/dom-event@0.37.0
  - @zag-js/dismissable@0.37.0
  - @zag-js/anatomy@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/utils@0.37.0
  - @zag-js/date-utils@0.37.0
  - @zag-js/dom-query@0.37.0
  - @zag-js/form-utils@0.37.0
  - @zag-js/live-region@0.37.0
  - @zag-js/popper@0.37.0
  - @zag-js/text-selection@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.3
  - @zag-js/core@0.36.3
  - @zag-js/types@0.36.3
  - @zag-js/utils@0.36.3
  - @zag-js/date-utils@0.36.3
  - @zag-js/dismissable@0.36.3
  - @zag-js/dom-event@0.36.3
  - @zag-js/dom-query@0.36.3
  - @zag-js/form-utils@0.36.3
  - @zag-js/live-region@0.36.3
  - @zag-js/popper@0.36.3
  - @zag-js/text-selection@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.2
  - @zag-js/core@0.36.2
  - @zag-js/types@0.36.2
  - @zag-js/utils@0.36.2
  - @zag-js/date-utils@0.36.2
  - @zag-js/dismissable@0.36.2
  - @zag-js/dom-event@0.36.2
  - @zag-js/dom-query@0.36.2
  - @zag-js/form-utils@0.36.2
  - @zag-js/live-region@0.36.2
  - @zag-js/popper@0.36.2
  - @zag-js/text-selection@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.1
  - @zag-js/core@0.36.1
  - @zag-js/types@0.36.1
  - @zag-js/utils@0.36.1
  - @zag-js/date-utils@0.36.1
  - @zag-js/dismissable@0.36.1
  - @zag-js/dom-event@0.36.1
  - @zag-js/dom-query@0.36.1
  - @zag-js/form-utils@0.36.1
  - @zag-js/live-region@0.36.1
  - @zag-js/popper@0.36.1
  - @zag-js/text-selection@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.36.0
  - @zag-js/anatomy@0.36.0
  - @zag-js/core@0.36.0
  - @zag-js/types@0.36.0
  - @zag-js/utils@0.36.0
  - @zag-js/date-utils@0.36.0
  - @zag-js/dom-event@0.36.0
  - @zag-js/dom-query@0.36.0
  - @zag-js/form-utils@0.36.0
  - @zag-js/live-region@0.36.0
  - @zag-js/popper@0.36.0
  - @zag-js/text-selection@0.36.0

## 0.35.0

### Minor Changes

- [#1214](https://github.com/chakra-ui/zag/pull/1214)
  [`36958b5`](https://github.com/chakra-ui/zag/commit/36958b59d51f3ad9f2193e107f8ca8952c698438) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - [BREAKING] Change date picker from `inputProps` to
  `getInputProps` to support multiple inputs.
  - Added a new prop `getPresetTriggerProps` to support custom trigger for common date presets (e.g. Last 7 days, Last
    30 days, etc.)

### Patch Changes

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36),
  [`d206b3a`](https://github.com/chakra-ui/zag/commit/d206b3a9df7f375da640e12590939a7994f41b9e),
  [`2b3edb1`](https://github.com/chakra-ui/zag/commit/2b3edb14d2e892ea70e289b54ba83fcd71e1bcab)]:
  - @zag-js/core@0.35.0
  - @zag-js/popper@0.35.0
  - @zag-js/date-utils@0.35.0
  - @zag-js/anatomy@0.35.0
  - @zag-js/types@0.35.0
  - @zag-js/utils@0.35.0
  - @zag-js/dismissable@0.35.0
  - @zag-js/dom-event@0.35.0
  - @zag-js/dom-query@0.35.0
  - @zag-js/form-utils@0.35.0
  - @zag-js/live-region@0.35.0
  - @zag-js/text-selection@0.35.0

## 0.34.0

### Patch Changes

- [`e037484`](https://github.com/chakra-ui/zag/commit/e0374847390a88e69d6e4b33f42fc6ab6291b2a8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where positioning doesn't work as expected when combined
  with entry/exit animations in the presence component

- Updated dependencies []:
  - @zag-js/anatomy@0.34.0
  - @zag-js/core@0.34.0
  - @zag-js/types@0.34.0
  - @zag-js/utils@0.34.0
  - @zag-js/date-utils@0.34.0
  - @zag-js/dismissable@0.34.0
  - @zag-js/dom-event@0.34.0
  - @zag-js/dom-query@0.34.0
  - @zag-js/form-utils@0.34.0
  - @zag-js/live-region@0.34.0
  - @zag-js/popper@0.34.0
  - @zag-js/text-selection@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.33.2
  - @zag-js/core@0.33.2
  - @zag-js/types@0.33.2
  - @zag-js/utils@0.33.2
  - @zag-js/date-utils@0.33.2
  - @zag-js/dismissable@0.33.2
  - @zag-js/dom-event@0.33.2
  - @zag-js/dom-query@0.33.2
  - @zag-js/form-utils@0.33.2
  - @zag-js/live-region@0.33.2
  - @zag-js/popper@0.33.2
  - @zag-js/text-selection@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.33.1
  - @zag-js/anatomy@0.33.1
  - @zag-js/types@0.33.1
  - @zag-js/utils@0.33.1
  - @zag-js/date-utils@0.33.1
  - @zag-js/dismissable@0.33.1
  - @zag-js/dom-event@0.33.1
  - @zag-js/dom-query@0.33.1
  - @zag-js/form-utils@0.33.1
  - @zag-js/live-region@0.33.1
  - @zag-js/popper@0.33.1
  - @zag-js/text-selection@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [[`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511)]:
  - @zag-js/core@0.33.0
  - @zag-js/anatomy@0.33.0
  - @zag-js/types@0.33.0
  - @zag-js/utils@0.33.0
  - @zag-js/date-utils@0.33.0
  - @zag-js/dismissable@0.33.0
  - @zag-js/dom-event@0.33.0
  - @zag-js/dom-query@0.33.0
  - @zag-js/form-utils@0.33.0
  - @zag-js/live-region@0.33.0
  - @zag-js/popper@0.33.0
  - @zag-js/text-selection@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.1
  - @zag-js/core@0.32.1
  - @zag-js/types@0.32.1
  - @zag-js/utils@0.32.1
  - @zag-js/date-utils@0.32.1
  - @zag-js/dismissable@0.32.1
  - @zag-js/dom-event@0.32.1
  - @zag-js/dom-query@0.32.1
  - @zag-js/form-utils@0.32.1
  - @zag-js/live-region@0.32.1
  - @zag-js/popper@0.32.1
  - @zag-js/text-selection@0.32.1

## 0.32.0

### Patch Changes

- [`83895b3`](https://github.com/chakra-ui/zag/commit/83895b35921461af71a38978da72b7145eb4d007) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where date picker initial value isn't set when using
  controlled context
  - Add `valueAsString` to `onValueChange` callback details
- Updated dependencies []:
  - @zag-js/anatomy@0.32.0
  - @zag-js/core@0.32.0
  - @zag-js/types@0.32.0
  - @zag-js/utils@0.32.0
  - @zag-js/date-utils@0.32.0
  - @zag-js/dismissable@0.32.0
  - @zag-js/dom-event@0.32.0
  - @zag-js/dom-query@0.32.0
  - @zag-js/form-utils@0.32.0
  - @zag-js/live-region@0.32.0
  - @zag-js/popper@0.32.0
  - @zag-js/text-selection@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.31.1
  - @zag-js/core@0.31.1
  - @zag-js/types@0.31.1
  - @zag-js/utils@0.31.1
  - @zag-js/date-utils@0.31.1
  - @zag-js/dismissable@0.31.1
  - @zag-js/dom-event@0.31.1
  - @zag-js/dom-query@0.31.1
  - @zag-js/form-utils@0.31.1
  - @zag-js/live-region@0.31.1
  - @zag-js/popper@0.31.1
  - @zag-js/text-selection@0.31.1

## 0.31.0

### Patch Changes

- [`08f788ab`](https://github.com/chakra-ui/zag/commit/08f788ab6381ed630ac03826b2f1b1054d66217f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `messages` context property to `translations`. This
  property was previously unused

- Updated dependencies [[`1b636579`](https://github.com/chakra-ui/zag/commit/1b63657923c69350e2f148e3ab9f22bc384af4a4)]:
  - @zag-js/popper@0.31.0
  - @zag-js/anatomy@0.31.0
  - @zag-js/core@0.31.0
  - @zag-js/types@0.31.0
  - @zag-js/utils@0.31.0
  - @zag-js/date-utils@0.31.0
  - @zag-js/dismissable@0.31.0
  - @zag-js/dom-event@0.31.0
  - @zag-js/dom-query@0.31.0
  - @zag-js/form-utils@0.31.0
  - @zag-js/live-region@0.31.0
  - @zag-js/text-selection@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.30.0
  - @zag-js/core@0.30.0
  - @zag-js/types@0.30.0
  - @zag-js/utils@0.30.0
  - @zag-js/date-utils@0.30.0
  - @zag-js/dismissable@0.30.0
  - @zag-js/dom-event@0.30.0
  - @zag-js/dom-query@0.30.0
  - @zag-js/form-utils@0.30.0
  - @zag-js/live-region@0.30.0
  - @zag-js/popper@0.30.0
  - @zag-js/text-selection@0.30.0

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
  - @zag-js/utils@0.29.0
  - @zag-js/date-utils@0.29.0
  - @zag-js/dismissable@0.29.0
  - @zag-js/dom-event@0.29.0
  - @zag-js/dom-query@0.29.0
  - @zag-js/form-utils@0.29.0
  - @zag-js/live-region@0.29.0
  - @zag-js/popper@0.29.0
  - @zag-js/text-selection@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.28.1
  - @zag-js/core@0.28.1
  - @zag-js/types@0.28.1
  - @zag-js/utils@0.28.1
  - @zag-js/date-utils@0.28.1
  - @zag-js/dismissable@0.28.1
  - @zag-js/dom-event@0.28.1
  - @zag-js/dom-query@0.28.1
  - @zag-js/form-utils@0.28.1
  - @zag-js/live-region@0.28.1
  - @zag-js/popper@0.28.1
  - @zag-js/text-selection@0.28.1

## 0.28.0

### Patch Changes

- [`4671ee78`](https://github.com/chakra-ui/zag/commit/4671ee7805e49d2cfa89845b17251dd54718eaec) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `aria-controls` was not added to trigger

- Updated dependencies [[`e433b3ee`](https://github.com/chakra-ui/zag/commit/e433b3ee5b49a1099b8be2df99a4a5056fc1ecfd)]:
  - @zag-js/utils@0.28.0
  - @zag-js/core@0.28.0
  - @zag-js/dismissable@0.28.0
  - @zag-js/popper@0.28.0
  - @zag-js/anatomy@0.28.0
  - @zag-js/types@0.28.0
  - @zag-js/date-utils@0.28.0
  - @zag-js/dom-event@0.28.0
  - @zag-js/dom-query@0.28.0
  - @zag-js/form-utils@0.28.0
  - @zag-js/live-region@0.28.0
  - @zag-js/text-selection@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.27.1
  - @zag-js/core@0.27.1
  - @zag-js/types@0.27.1
  - @zag-js/utils@0.27.1
  - @zag-js/date-utils@0.27.1
  - @zag-js/dismissable@0.27.1
  - @zag-js/dom-event@0.27.1
  - @zag-js/dom-query@0.27.1
  - @zag-js/form-utils@0.27.1
  - @zag-js/live-region@0.27.1
  - @zag-js/popper@0.27.1
  - @zag-js/text-selection@0.27.1

## 0.27.0

### Minor Changes

- [`abaec35b`](https://github.com/chakra-ui/zag/commit/abaec35bc042edd79347254d8d76fa66aa0fb711) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Remove support for `inline` in datepicker and replace with
  `closeOnSelect` for API consistency.
  - Add `data-placement` to trigger and content parts for position-aware styling.

### Patch Changes

- [`3f7ea393`](https://github.com/chakra-ui/zag/commit/3f7ea3936cb86231a105f5d919aff44ddaea60e1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `api.isOpen` returned `undefined` in some cases

- Updated dependencies [[`152b0a78`](https://github.com/chakra-ui/zag/commit/152b0a78b6ba18442f38164ce90789bc243f6e00)]:
  - @zag-js/core@0.27.0
  - @zag-js/anatomy@0.27.0
  - @zag-js/types@0.27.0
  - @zag-js/utils@0.27.0
  - @zag-js/date-utils@0.27.0
  - @zag-js/dismissable@0.27.0
  - @zag-js/dom-event@0.27.0
  - @zag-js/dom-query@0.27.0
  - @zag-js/form-utils@0.27.0
  - @zag-js/live-region@0.27.0
  - @zag-js/popper@0.27.0
  - @zag-js/text-selection@0.27.0

## 0.26.0

### Minor Changes

- [`7fa9cbb4`](https://github.com/chakra-ui/zag/commit/7fa9cbb42cec51ce1a96fd0aaa30f2231f3d9a17) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add parse function to avoid installing additional
  `@internationalized/date` package
  - Export more date picker types

### Patch Changes

- [`041a9e00`](https://github.com/chakra-ui/zag/commit/041a9e00e503ce62a198db45ea7b757de7c39263) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `dir` attribute was not applied to all element
  parts

- Updated dependencies []:
  - @zag-js/anatomy@0.26.0
  - @zag-js/core@0.26.0
  - @zag-js/types@0.26.0
  - @zag-js/utils@0.26.0
  - @zag-js/date-utils@0.26.0
  - @zag-js/dismissable@0.26.0
  - @zag-js/dom-event@0.26.0
  - @zag-js/dom-query@0.26.0
  - @zag-js/form-utils@0.26.0
  - @zag-js/live-region@0.26.0
  - @zag-js/popper@0.26.0
  - @zag-js/text-selection@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.25.0
  - @zag-js/core@0.25.0
  - @zag-js/types@0.25.0
  - @zag-js/utils@0.25.0
  - @zag-js/date-utils@0.25.0
  - @zag-js/dismissable@0.25.0
  - @zag-js/dom-event@0.25.0
  - @zag-js/dom-query@0.25.0
  - @zag-js/form-utils@0.25.0
  - @zag-js/live-region@0.25.0
  - @zag-js/popper@0.25.0
  - @zag-js/text-selection@0.25.0

## 0.24.0

### Patch Changes

- [`90592285`](https://github.com/chakra-ui/zag/commit/905922852fe7e1725f9bd3af4e09dbb9328b0a7e) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Add missing table head element

- Updated dependencies [[`51712f4b`](https://github.com/chakra-ui/zag/commit/51712f4b22fe977bc02dabeda0350cdce5772619)]:
  - @zag-js/popper@0.24.0
  - @zag-js/anatomy@0.24.0
  - @zag-js/core@0.24.0
  - @zag-js/types@0.24.0
  - @zag-js/utils@0.24.0
  - @zag-js/date-utils@0.24.0
  - @zag-js/dismissable@0.24.0
  - @zag-js/dom-event@0.24.0
  - @zag-js/dom-query@0.24.0
  - @zag-js/form-utils@0.24.0
  - @zag-js/live-region@0.24.0
  - @zag-js/text-selection@0.24.0

## 0.23.0

### Minor Changes

- [#902](https://github.com/chakra-ui/zag/pull/902)
  [`0aff6bfb`](https://github.com/chakra-ui/zag/commit/0aff6bfb4c8514de7b13f384e2254707f5b0e8b4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Redesign datepicker API and rename component parts

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.23.0
  - @zag-js/core@0.23.0
  - @zag-js/types@0.23.0
  - @zag-js/utils@0.23.0
  - @zag-js/date-utils@0.23.0
  - @zag-js/dismissable@0.23.0
  - @zag-js/dom-event@0.23.0
  - @zag-js/dom-query@0.23.0
  - @zag-js/form-utils@0.23.0
  - @zag-js/live-region@0.23.0
  - @zag-js/popper@0.23.0
  - @zag-js/text-selection@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [[`6d439ac2`](https://github.com/chakra-ui/zag/commit/6d439ac2171d3158e8ba43dcc35f84e52707dae6)]:
  - @zag-js/dismissable@0.22.0
  - @zag-js/anatomy@0.22.0
  - @zag-js/core@0.22.0
  - @zag-js/types@0.22.0
  - @zag-js/utils@0.22.0
  - @zag-js/date-utils@0.22.0
  - @zag-js/dom-event@0.22.0
  - @zag-js/dom-query@0.22.0
  - @zag-js/form-utils@0.22.0
  - @zag-js/live-region@0.22.0
  - @zag-js/popper@0.22.0
  - @zag-js/text-selection@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies [[`e9d425c4`](https://github.com/chakra-ui/zag/commit/e9d425c427e0b9386680c8e7906f71a8c9a45978)]:
  - @zag-js/popper@0.21.0
  - @zag-js/anatomy@0.21.0
  - @zag-js/core@0.21.0
  - @zag-js/types@0.21.0
  - @zag-js/utils@0.21.0
  - @zag-js/date-utils@0.21.0
  - @zag-js/dismissable@0.21.0
  - @zag-js/dom-event@0.21.0
  - @zag-js/dom-query@0.21.0
  - @zag-js/form-utils@0.21.0
  - @zag-js/live-region@0.21.0
  - @zag-js/text-selection@0.21.0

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
  - @zag-js/utils@0.20.0
  - @zag-js/date-utils@0.20.0
  - @zag-js/dismissable@0.20.0
  - @zag-js/dom-event@0.20.0
  - @zag-js/dom-query@0.20.0
  - @zag-js/form-utils@0.20.0
  - @zag-js/live-region@0.20.0
  - @zag-js/popper@0.20.0
  - @zag-js/text-selection@0.20.0

## 0.19.1

### Patch Changes

- [`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where change callbacks could be executed excessively
  when no value changed.

- Updated dependencies [[`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016),
  [`3f0b6a19`](https://github.com/chakra-ui/zag/commit/3f0b6a19dcf9779846efb2bc093235299301bbdb)]:
  - @zag-js/utils@0.19.1
  - @zag-js/core@0.19.1
  - @zag-js/dismissable@0.19.1
  - @zag-js/popper@0.19.1
  - @zag-js/anatomy@0.19.1
  - @zag-js/types@0.19.1
  - @zag-js/date-utils@0.19.1
  - @zag-js/dom-event@0.19.1
  - @zag-js/dom-query@0.19.1
  - @zag-js/form-utils@0.19.1
  - @zag-js/live-region@0.19.1
  - @zag-js/text-selection@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies [[`8845d75a`](https://github.com/chakra-ui/zag/commit/8845d75a72f6d082e1566fe7e65e76e343b60971),
  [`4c578aab`](https://github.com/chakra-ui/zag/commit/4c578aab2d330405077bb790e884f968b6b5703f)]:
  - @zag-js/popper@0.19.0
  - @zag-js/form-utils@0.19.0
  - @zag-js/anatomy@0.19.0
  - @zag-js/core@0.19.0
  - @zag-js/types@0.19.0
  - @zag-js/utils@0.19.0
  - @zag-js/date-utils@0.19.0
  - @zag-js/dismissable@0.19.0
  - @zag-js/dom-event@0.19.0
  - @zag-js/dom-query@0.19.0
  - @zag-js/live-region@0.19.0
  - @zag-js/text-selection@0.19.0

## 0.18.0

### Patch Changes

- [`d65e8fc1`](https://github.com/chakra-ui/zag/commit/d65e8fc1a78cfc3ccee709055ee7f9c1fc28dacb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where datepicker value `onChange` returned a proxy array

- [`5c6431db`](https://github.com/chakra-ui/zag/commit/5c6431db3bbf8f9200e62f75b0ceaf74348131cf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where clearing the date picker value prevent selecting a
  new date when `inline: true` is set

- Updated dependencies [[`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa)]:
  - @zag-js/utils@0.18.0
  - @zag-js/core@0.18.0
  - @zag-js/dismissable@0.18.0
  - @zag-js/popper@0.18.0
  - @zag-js/anatomy@0.18.0
  - @zag-js/types@0.18.0
  - @zag-js/date-utils@0.18.0
  - @zag-js/dom-event@0.18.0
  - @zag-js/dom-query@0.18.0
  - @zag-js/form-utils@0.18.0
  - @zag-js/live-region@0.18.0
  - @zag-js/text-selection@0.18.0

## 0.17.0

### Minor Changes

- [#789](https://github.com/chakra-ui/zag/pull/789)
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor machine event handling and rename `PublicApi` to `Api`

### Patch Changes

- Updated dependencies [[`82d1ab7b`](https://github.com/chakra-ui/zag/commit/82d1ab7b61d75fa6d7678e60af53b84c5d93e74b),
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82)]:
  - @zag-js/form-utils@0.17.0
  - @zag-js/dom-query@0.17.0
  - @zag-js/dismissable@0.17.0
  - @zag-js/popper@0.17.0
  - @zag-js/text-selection@0.17.0
  - @zag-js/dom-event@0.17.0
  - @zag-js/anatomy@0.17.0
  - @zag-js/core@0.17.0
  - @zag-js/types@0.17.0
  - @zag-js/utils@0.17.0
  - @zag-js/date-utils@0.17.0
  - @zag-js/live-region@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.16.0
  - @zag-js/core@0.16.0
  - @zag-js/types@0.16.0
  - @zag-js/utils@0.16.0
  - @zag-js/date-utils@0.16.0
  - @zag-js/dismissable@0.16.0
  - @zag-js/dom-event@0.16.0
  - @zag-js/dom-query@0.16.0
  - @zag-js/form-utils@0.16.0
  - @zag-js/live-region@0.16.0
  - @zag-js/popper@0.16.0
  - @zag-js/text-selection@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.15.0
  - @zag-js/core@0.15.0
  - @zag-js/types@0.15.0
  - @zag-js/utils@0.15.0
  - @zag-js/date-utils@0.15.0
  - @zag-js/dismissable@0.15.0
  - @zag-js/dom-event@0.15.0
  - @zag-js/dom-query@0.15.0
  - @zag-js/form-utils@0.15.0
  - @zag-js/live-region@0.15.0
  - @zag-js/popper@0.15.0
  - @zag-js/text-selection@0.15.0

## 0.14.0

### Minor Changes

- [#770](https://github.com/chakra-ui/zag/pull/770)
  [`da816837`](https://github.com/chakra-ui/zag/commit/da81683750f52bab6ea1ea03da2bd4fd81ea0db2) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Add positioner part to date picker machine to allow dynamic
  positioning.

- [`dfa8b390`](https://github.com/chakra-ui/zag/commit/dfa8b390b2669e7619f9d32d6e3750d9cbbe5c03) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Removed unused part label. Renamed header to rowHeader to be more
  precise.

### Patch Changes

- Updated dependencies [[`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030)]:
  - @zag-js/dom-query@0.14.0
  - @zag-js/dismissable@0.14.0
  - @zag-js/popper@0.14.0
  - @zag-js/text-selection@0.14.0
  - @zag-js/dom-event@0.14.0
  - @zag-js/anatomy@0.14.0
  - @zag-js/core@0.14.0
  - @zag-js/types@0.14.0
  - @zag-js/utils@0.14.0
  - @zag-js/date-utils@0.14.0
  - @zag-js/form-utils@0.14.0
  - @zag-js/live-region@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [[`4a2d8b77`](https://github.com/chakra-ui/zag/commit/4a2d8b77d1e71ad6b6c10134bc4186db6e6c0414)]:
  - @zag-js/core@0.13.0
  - @zag-js/anatomy@0.13.0
  - @zag-js/types@0.13.0
  - @zag-js/utils@0.13.0
  - @zag-js/date-utils@0.13.0
  - @zag-js/dismissable@0.13.0
  - @zag-js/dom-event@0.13.0
  - @zag-js/dom-query@0.13.0
  - @zag-js/form-utils@0.13.0
  - @zag-js/live-region@0.13.0
  - @zag-js/text-selection@0.13.0

## 0.12.0

### Minor Changes

- [`72946ada`](https://github.com/chakra-ui/zag/commit/72946ada6d247fcd3442ca3b76b9f3db2d985e38) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-state` attribute to allow styling the open/closed state
  or checked/unchecked states

  **Potential breaking change:**

  We replaced `data-expanded` or `data-checked` to `data-state` attribute
  - `data-expanded` maps to `data-state="open"` or `data-state="closed"`
  - `data-checked` maps to `data-state="checked"` or `data-state="unchecked"`
  - `data-indeterminate` maps to `data-state="indeterminate"`
  - `data-open` maps to `data-state="open"`

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.12.0
  - @zag-js/core@0.12.0
  - @zag-js/types@0.12.0
  - @zag-js/utils@0.12.0
  - @zag-js/date-utils@0.12.0
  - @zag-js/dismissable@0.12.0
  - @zag-js/dom-event@0.12.0
  - @zag-js/dom-query@0.12.0
  - @zag-js/form-utils@0.12.0
  - @zag-js/live-region@0.12.0
  - @zag-js/text-selection@0.12.0

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.2
  - @zag-js/core@0.11.2
  - @zag-js/types@0.11.2
  - @zag-js/utils@0.11.2
  - @zag-js/date-utils@0.11.2
  - @zag-js/dismissable@0.11.2
  - @zag-js/dom-event@0.11.2
  - @zag-js/dom-query@0.11.2
  - @zag-js/form-utils@0.11.2
  - @zag-js/live-region@0.11.2
  - @zag-js/text-selection@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.1
  - @zag-js/core@0.11.1
  - @zag-js/types@0.11.1
  - @zag-js/utils@0.11.1
  - @zag-js/date-utils@0.11.1
  - @zag-js/dismissable@0.11.1
  - @zag-js/dom-event@0.11.1
  - @zag-js/dom-query@0.11.1
  - @zag-js/form-utils@0.11.1
  - @zag-js/live-region@0.11.1
  - @zag-js/text-selection@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/text-selection@0.11.0
  - @zag-js/dismissable@0.11.0
  - @zag-js/live-region@0.11.0
  - @zag-js/date-utils@0.11.0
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
  - @zag-js/utils@0.10.5
  - @zag-js/date-utils@0.10.5
  - @zag-js/dismissable@0.10.5
  - @zag-js/dom-event@0.10.5
  - @zag-js/dom-query@0.10.5
  - @zag-js/form-utils@0.10.5
  - @zag-js/live-region@0.10.5
  - @zag-js/text-selection@0.10.5

## 0.10.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.4
  - @zag-js/core@0.10.4
  - @zag-js/types@0.10.4
  - @zag-js/utils@0.10.4
  - @zag-js/date-utils@0.10.4
  - @zag-js/dismissable@0.10.4
  - @zag-js/dom-event@0.10.4
  - @zag-js/dom-query@0.10.4
  - @zag-js/form-utils@0.10.4
  - @zag-js/live-region@0.10.4
  - @zag-js/text-selection@0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- Updated dependencies [[`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7),
  [`775f11c9`](https://github.com/chakra-ui/zag/commit/775f11c96759197fcbad14b5b8a0fbde095efc55)]:
  - @zag-js/anatomy@0.10.3
  - @zag-js/core@0.10.3
  - @zag-js/types@0.10.3
  - @zag-js/utils@0.10.3
  - @zag-js/date-utils@0.10.3
  - @zag-js/dismissable@0.10.3
  - @zag-js/dom-event@0.10.3
  - @zag-js/dom-query@0.10.3
  - @zag-js/form-utils@0.10.3
  - @zag-js/live-region@0.10.3
  - @zag-js/text-selection@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.2
  - @zag-js/core@0.10.2
  - @zag-js/types@0.10.2
  - @zag-js/utils@0.10.2
  - @zag-js/date-utils@0.10.2
  - @zag-js/dismissable@0.10.2
  - @zag-js/dom-event@0.10.2
  - @zag-js/dom-query@0.10.2
  - @zag-js/form-utils@0.10.2
  - @zag-js/live-region@0.10.2
  - @zag-js/text-selection@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.1
  - @zag-js/core@0.10.1
  - @zag-js/types@0.10.1
  - @zag-js/utils@0.10.1
  - @zag-js/date-utils@0.10.1
  - @zag-js/dismissable@0.10.1
  - @zag-js/dom-event@0.10.1
  - @zag-js/dom-query@0.10.1
  - @zag-js/form-utils@0.10.1
  - @zag-js/live-region@0.10.1
  - @zag-js/text-selection@0.10.1

## 0.10.0

### Patch Changes

- [`b54e658d`](https://github.com/chakra-ui/zag/commit/b54e658d1eb007479deb8a34b48672b92507d0ba) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix scroll hijacking issue during initial and return focus

- Updated dependencies [[`dbc13547`](https://github.com/chakra-ui/zag/commit/dbc13547deeef869640f637f3c0affab8fb82c17),
  [`e8ac03ef`](https://github.com/chakra-ui/zag/commit/e8ac03ef4b820773a5875db861735e2aac8f29da),
  [`d2838286`](https://github.com/chakra-ui/zag/commit/d2838286fc13acae3f0818653d5feee982703f23),
  [`2a1fb4a0`](https://github.com/chakra-ui/zag/commit/2a1fb4a0740e6ad8e2902265e14597f087007675),
  [`a30258e8`](https://github.com/chakra-ui/zag/commit/a30258e8137bfba5811471919e463b79039848b6)]:
  - @zag-js/dom-event@0.10.0
  - @zag-js/dom-query@0.10.0
  - @zag-js/anatomy@0.10.0
  - @zag-js/types@0.10.0
  - @zag-js/dismissable@0.10.0
  - @zag-js/text-selection@0.10.0
  - @zag-js/core@0.10.0
  - @zag-js/utils@0.10.0
  - @zag-js/date-utils@0.10.0
  - @zag-js/form-utils@0.10.0
  - @zag-js/live-region@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies [[`280015e3`](https://github.com/chakra-ui/zag/commit/280015e36539f23731cba09a28e1371d5760b8b4)]:
  - @zag-js/dom-event@0.9.2
  - @zag-js/dismissable@0.9.2
  - @zag-js/anatomy@0.9.2
  - @zag-js/core@0.9.2
  - @zag-js/types@0.9.2
  - @zag-js/utils@0.9.2
  - @zag-js/date-utils@0.9.2
  - @zag-js/dom-query@0.9.2
  - @zag-js/form-utils@0.9.2
  - @zag-js/live-region@0.9.2
  - @zag-js/text-selection@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/anatomy@0.9.1
  - @zag-js/core@0.9.1
  - @zag-js/types@0.9.1
  - @zag-js/utils@0.9.1
  - @zag-js/date-utils@0.9.1
  - @zag-js/dismissable@0.9.1
  - @zag-js/dom-event@0.9.1
  - @zag-js/dom-query@0.9.1
  - @zag-js/form-utils@0.9.1
  - @zag-js/live-region@0.9.1
  - @zag-js/text-selection@0.9.1

## 0.9.0

### Patch Changes

- [`9d7c3bbe`](https://github.com/chakra-ui/zag/commit/9d7c3bbed06e44897a7fc2bfc16cd71ba9fc26df) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix inconsistencies in api methods and naming conventions

- Updated dependencies [[`6274ed5e`](https://github.com/chakra-ui/zag/commit/6274ed5e460400ef7038d2b3b6c1f0ce679ca649),
  [`9d7c3bbe`](https://github.com/chakra-ui/zag/commit/9d7c3bbed06e44897a7fc2bfc16cd71ba9fc26df)]:
  - @zag-js/anatomy@0.9.0
  - @zag-js/date-utils@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [[`fb4fb42d`](https://github.com/chakra-ui/zag/commit/fb4fb42d8aacc5844945dd7b1bd27b94c978ca4e)]:
  - @zag-js/text-selection@0.8.0
  - @zag-js/dismissable@0.8.0
  - @zag-js/dom-event@0.8.0

## 0.7.0

### Patch Changes

- [`d3c11c51`](https://github.com/chakra-ui/zag/commit/d3c11c510dedda6d86159ed7e5736d9e7083c028) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure ids of underlying elements can customized based on `ids`
  context property.

- Updated dependencies [[`413cdf18`](https://github.com/chakra-ui/zag/commit/413cdf180f718469c9c8b879a43aa4501d1ae59c)]:
  - @zag-js/core@0.7.0

## 0.6.0

### Patch Changes

- [`86b03aeb`](https://github.com/chakra-ui/zag/commit/86b03aebf88b72492d114ac2ea76ba0fda718416) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where `focusedValue` was not synced with `value`
  property.
  - Fix issue where input value was not updated when `locale` and `value` changed.
- Updated dependencies [[`657df96e`](https://github.com/chakra-ui/zag/commit/657df96e0fbc59dcab8d06eb90105519d32b527f)]:
  - @zag-js/dom-event@0.6.0
  - @zag-js/dismissable@0.6.0

## 0.5.0

### Patch Changes

- [`7f4b6e45`](https://github.com/chakra-ui/zag/commit/7f4b6e4566f8015e9d258852330d3f4d32bc5757) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Refactor to use `CalendarDateTime` instead of `CalendarDate` to
  match the native date functionality.
  - Improve input event handling to only allow valid characters and separators.
- Updated dependencies [[`ec07ff35`](https://github.com/chakra-ui/zag/commit/ec07ff3590916ebcb4450b64207370ee2af9d3d1),
  [`7f4b6e45`](https://github.com/chakra-ui/zag/commit/7f4b6e4566f8015e9d258852330d3f4d32bc5757),
  [`54377b1c`](https://github.com/chakra-ui/zag/commit/54377b1c4ed85deb06453a00648b7c2c1f0c72df)]:
  - @zag-js/core@0.5.0
  - @zag-js/date-utils@0.5.0
  - @zag-js/types@0.5.0
  - @zag-js/dom-event@0.5.0
  - @zag-js/dismissable@0.5.0

## 0.0.10

### Patch Changes

- [`39793c63`](https://github.com/chakra-ui/zag/commit/39793c634f1cb8eac458c5f11da2ecfdfa325329) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix performance issue on React.js due to excessive `.focus()`
  calls in day cell trigger
  - Fix issue where HOME and END keys don't work as expected
  - Fix keyboard selection when `selectionMode` is set to `range`
- Updated dependencies [[`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0),
  [`7f9c16a4`](https://github.com/chakra-ui/zag/commit/7f9c16a4257b9a022c3bfc9d736108b1d0f55a2e)]:
  - @zag-js/utils@0.3.4
  - @zag-js/core@0.2.12
  - @zag-js/date-utils@0.1.4
  - @zag-js/dismissable@0.2.6

## 0.0.9

### Patch Changes

- [#565](https://github.com/chakra-ui/zag/pull/565)
  [`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Simplify date picker utilities and machine

- [`fefa5098`](https://github.com/chakra-ui/zag/commit/fefa5098f400ee6b04e5636c8b0b016dca5b2360) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump `@internationalized/date` dependency

- Updated dependencies [[`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2),
  [`fefa5098`](https://github.com/chakra-ui/zag/commit/fefa5098f400ee6b04e5636c8b0b016dca5b2360),
  [`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2),
  [`9d4db09e`](https://github.com/chakra-ui/zag/commit/9d4db09e1b31b4f5bd85a04622359b3312171741)]:
  - @zag-js/date-utils@0.1.3
  - @zag-js/core@0.2.11
  - @zag-js/dismissable@0.2.5

## 0.0.8

### Patch Changes

- Updated dependencies [[`1446d88b`](https://github.com/chakra-ui/zag/commit/1446d88bff3848f2a2ec0a793ee83281cda966e8)]:
  - @zag-js/dom-query@0.1.4

## 0.0.7

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

- [`5277f653`](https://github.com/chakra-ui/zag/commit/5277f65311c46e5792f605021d58b3b7e7dc3eaa) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update dependencies to latest versions

- Updated dependencies [[`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99)]:
  - @zag-js/text-selection@0.0.1
  - @zag-js/live-region@0.2.3
  - @zag-js/date-utils@0.1.2
  - @zag-js/dom-event@0.0.1
  - @zag-js/dom-query@0.1.3
  - @zag-js/core@0.2.10

## 0.0.6

### Patch Changes

- Updated dependencies [[`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c)]:
  - @zag-js/core@0.2.9

## 0.0.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.2.8

## 0.0.4

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

- Updated dependencies [[`f7bb988a`](https://github.com/chakra-ui/zag/commit/f7bb988aaeda6c6caebe95823f4cd44baa0d5e78),
  [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7),
  [`fef822b9`](https://github.com/chakra-ui/zag/commit/fef822b91a4a9dbfc3c1e8f88a89727a3231326a)]:
  - @zag-js/core@0.2.7
  - @zag-js/anatomy@0.1.4
  - @zag-js/types@0.3.4
  - @zag-js/date-utils@0.1.1
  - @zag-js/live-region@0.2.2

## 0.0.3

### Patch Changes

- Updated dependencies [[`80de0b7c`](https://github.com/chakra-ui/zag/commit/80de0b7c7f888a254a3e1fec2da5338e235bc699)]:
  - @zag-js/core@0.2.6

## 0.0.2

### Patch Changes

- [`5f0aef04`](https://github.com/chakra-ui/zag/commit/5f0aef04601bd65ded6b352c8b6695716df8fc3e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `this` type throws a `TypeError` when `api`
  properties are destructured.

## 0.0.1

### Patch Changes

- Updated dependencies [[`c1f609df`](https://github.com/chakra-ui/zag/commit/c1f609dfabbc31c296ebdc1e89480313130f832b),
  [`c7e85e20`](https://github.com/chakra-ui/zag/commit/c7e85e20d4d08b56852768becf2fc5f7f4275dcc),
  [`de1af599`](https://github.com/chakra-ui/zag/commit/de1af599a515d2b0d09ee7c5d92835088ae05201)]:
  - @zag-js/types@0.3.3
  - @zag-js/core@0.2.5
  - @zag-js/date-utils@0.1.0
  - @zag-js/live-region@0.2.1
