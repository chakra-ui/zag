# @zag-js/testing

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Make model methods that take two values
  take one object:

  ```diff
  - await I.fillInput(0, "1")
  + await I.fillInput({ index: 0, value: "1" })
  ```

  - Autocomplete and password input: `seeInputSelection`.

  - Color picker: `clickChannelSliderTrack`, `dragChannelSliderThumb` and `seeChannelSliderThumbAt`.

  - Pin input: `fillInput`, `seeInputValue`, `seeInputMode`, `seeInputAutocomplete` and `seeInputEnterKeyHint`.

  - Scheduler: `seeNumberOfEvents`, `seeNumberOfSeriesEvents`, `seeSeriesDates`, `seeEventInResource` and
    `dontSeeEventInResource`.

  - Slider: `seeThumbValue` and `dontSeeThumbValue`.

  - Splitter: `seePanelWidth`, `seeResizeTriggerValue`, `seeResizeTriggerMinValue` and `seeResizeTriggerOrientation`.

  - **Breaking:** Rename model methods so they all follow the same pattern:

    | Model                      | Before                              | After                                                                    |
    | -------------------------- | ----------------------------------- | ------------------------------------------------------------------------ |
    | Angle slider               | `clickControlAtAngle(90)`           | `clickControl({ degrees: 90 })`                                          |
    | Angle slider               | `dragThumbTo(90, { grab })`         | `dragThumb({ degrees: 90, grab })`                                       |
    | Angle slider               | `seeValueNear(90, { within: 5 })`   | `seeValueCloseTo({ degrees: 90, within: 5 })`                            |
    | Dialog                     | `seeCloseIsFocused()`               | `seeCloseTriggerIsFocused()`                                             |
    | Number input               | `seeInputValueNear(60)`             | `seeInputValueCloseTo({ value: 60 })`                                    |
    | Password input             | `seeVisibilityTriggerPressed(bool)` | `seeVisibilityTriggerIsPressed()`, `dontSeeVisibilityTriggerIsPressed()` |
    | Rating group               | `seeItemIsFocusable()`              | `seeItemIsTabbable()`                                                    |
    | Rating group               | `dontSeeItemIsFocusable()`          | `dontSeeItemIsTabbable()`                                                |
    | Scheduler                  | `clickMoreEvents()`                 | `clickMoreEventsTrigger()`                                               |
    | Scheduler                  | `seeEventCount()`                   | `seeNumberOfEvents()`                                                    |
    | Scheduler                  | `seeSeriesCount()`                  | `seeNumberOfSeriesEvents()`                                              |
    | Scroll area                | `clickScrollbarAtPercent(80)`       | `clickScrollbar({ percent: 80 })`                                        |
    | Scroll area                | `wheelViewport(deltaY)`             | `wheelViewport({ deltaY })`                                              |
    | Scroll picker              | `seeAtRest()`                       | `seeIsAtRest()`                                                          |
    | Scroll picker              | `seeItemCentered()`                 | `seeItemIsCentered()`                                                    |
    | Scroll picker              | `wheel(deltaY)`                     | `wheelViewport({ deltaY })`                                              |
    | Segmented control, toolbar | `seeItemIsTabStop()`                | `seeItemIsTabbable()`                                                    |
    | Slider                     | `clickControlAtPercent(30)`         | `clickControl({ percent: 30 })`                                          |
    | Slider                     | `dragThumbToPercent(0, 80)`         | `dragThumb({ index: 0, percent: 80 })`                                   |
    | Slider                     | `grabPointAtPercent(50)`            | `grabPoint({ percent: 50 })`                                             |
    | Toolbar                    | `dontSeeItemIsTabStop()`            | `dontSeeItemIsTabbable()`                                                |

  - **Breaking:** Make `trigger` and `content` methods in the dialog and drawer models that take a trigger `value`, like
    in the popover model. In the drawer model, `backdrop`, `grabber` and `closeTrigger` are now getters. This only
    affects models that extend them.

  - **Breaking:** Remove `typeInInput()` from the combobox, date picker, editable and number input models. Focus the
    input, then call `type()`.

  - **Breaking:** Remove `CascadeSelectModel`, since `@zag-js/cascade-select` is removed.

  - **Breaking:** Custom drivers need to implement `commitComposition()`, `flick()`, `movePointerTo()`, `paste()`,
    `pressPointer()`, `resetForm()`, `selectOption()` and `setComposition()`, and to find `sameId` and `firstOf`
    targets.

  - Add `CheckboxModel` and `CollapsibleModel`.

  - Add methods to every model: `paste()`, `resetForm()`, `releasePointer()`, and `setComposition()` and
    `commitComposition()` to test typing with an input method (IME).

  - Add a trigger `value` option to the dialog and drawer models, for several triggers that share one popup:
    `clickTrigger({ value: "2" })`.

  - Add `ControlOrMeta` to the click `modifiers`, like in `pressKey`.

  - Add methods to these models:

    - **Accordion**: `seeAllItemsAreExpanded()` and `dontSeeExpandedItem()`.

    - **Angle slider**: `clickLabel()`, `pressPointerAt()`, `movePointerTo()`, and checks for the thumb's range, value
      text and states.

    - **Autocomplete**: `seeItemIsInView()`.

    - **Carousel**: `flickViewport()`, `pressViewport()`, `movePointerBy()`, `focusViewport()`, `hoverViewport()`,
      `wheelViewport()`, `focusNextTrigger()`, `focusPreviousTrigger()`, `waitForScrollSettle()`,
      `grabScrollPosition()`, and checks for the scroll position, slides and triggers.

    - **Clipboard**: `clickLabel()`, `seeInputSelection()`, `seeInputIsFocused()` and `seeTriggerLabel()`.

    - **Color picker**: `clickLabel()`, `clickFormatTrigger()`, `clickEyeDropperTrigger()`, `clickArea()`,
      `pressAreaAt()`, `moveAreaPointerTo()`, `pressChannelSliderAt()`, `moveChannelSliderPointerTo()`, checks for the
      thumbs and channel inputs, and support for vertical sliders.

    - **Combobox**: `blurInput()`, `unhoverItem()`, `rightClickItem()`, `seeFormValue()` and `dontSeeInputIsDisabled()`.

    - **Date input**: `clickLabel()`, `seeSegmentValue()`, `seeSegmentValueText()`, `seeSegmentRange()` and
      `seeSegmentIsInvalid()`.

    - **Date picker**: `selectMonth()`, `selectYear()`, `clickInput()`, `clickViewTrigger()`, `clickPreviousTrigger()`,
      `clickOutsideDayCell()`, and checks for days, the table name and the triggers.

    - **Dialog**: `pressContent()`, `movePointerOutside()`, `seeInContent()`, `seeContentRole()`,
      `seeContentIsFocused()`, `seeContentIsLabelled()`, `seeTriggerIsExpanded()`, `seeTriggerIsCurrent()`, and support
      for dialogs without a trigger.

    - **Drawer**: `dragSwipeArea()`, `touchSwipeSwipeArea()`, `clickSwipeArea()`, `waitForContentAnimations()` and
      `seeFocusInside()`.

    - **Drag and drop**: `pressDragHandle()`, `movePointerTo()` with an `offset`, `seeDropDepth()`,
      `seeDragHandleIsFocused()` and the `on` placement.

    - **Slider**: `clickLabel()`, `rightClickControl()`, `pressPointerAt()`, `movePointerTo()`, `steps` for
      `dragThumb()`, and checks for the slider's focus and the thumb's range, focus ring and states.

    - **Switch**: `seeIsReadOnly()`, `seeIsRequired()` and `force` for `click()`.

    - **Tags input**: `seeLabelIsFocused()`, `dontSeeLabelIsFocused()`, `seeInputIsDisabled()` and
      `dontSeeInputIsDisabled()`.

    - **Tree view**: `seeNodes()`, `seeNodeLevel()`, and loading, checkbox and expand trigger methods.

  - Make the carousel model's `dragViewport()` rest before it releases, so it never counts as a flick.

  - Fix the drag and drop model's `dragItemTo` and `pressDragHandle` for items without a drag handle.

  - Add `seeInputIsInvalid` and `dontSeeInputIsInvalid` to the date picker model.

- Updated dependencies [[`913a08b`](https://github.com/chakra-ui/zag/commit/913a08b66833e4b84c5b90c2eef9dd0fefab7518)]:
  - @zag-js/vanilla@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.9
  - @zag-js/vanilla@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`da8c917`](https://github.com/chakra-ui/zag/commit/da8c91779080aba8c21143a922b67bec798b8733) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `ListboxModel.seeListOrientation()`.

  - Add `seeInputAutocomplete()`, `seeInputSelection()`, and `seeVisibilityTriggerPressed()` to `PasswordInputModel`.

  - Add `release: false` to drags and `releasePointer()`, to check a gesture mid-drag.

  - Add scheduler model helpers for drops, slot selection, recurring series, views, the drag preview and announcements.

  - Fix model actions and reads failing when the component renders after page load.

  - Add `ListboxModel.seeItemIsDisabled()`, and `force` to `SelectModel.clickItem()`.

  - Check the thumb as well as the scrollbar in `ScrollAreaModel.seeIsScrolling()`.

- Updated dependencies [[`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715)]:
  - @zag-js/types@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8
  - @zag-js/vanilla@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- [#3793](https://github.com/chakra-ui/zag/pull/3793)
  [`6fa86e7`](https://github.com/chakra-ui/zag/commit/6fa86e7f6e3e6ed39b2fc3f83897e3f87a6c1007) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `SegmentedControlModel`.

  - Add model helpers for hover, label and item clicks, editable typing, and focus rings (`seeXFocusRing` /
    `dontSeeXFocusRing`).

  - Add `unhover` to `Driver`. Custom drivers need to implement it.

  - Add `userEventInput` to `@zag-js/testing/vitest`, and accept key combos like `"Shift+ArrowUp"` in `pressKey`.

  - Make the jsdom and happy-dom driver behave more like a browser when typing, clicking, focusing and timing frames.

  - Fix the Playwright driver releasing modifier keys a test holds during a click.

  - Make `SliderModel.seeThumbIsReadOnly` also check `data-readonly`.

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.7
  - @zag-js/vanilla@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- [#3779](https://github.com/chakra-ui/zag/pull/3779)
  [`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Skip loop copies when `CarouselModel` finds items by
  index.

- [#3779](https://github.com/chakra-ui/zag/pull/3779)
  [`693c99e`](https://github.com/chakra-ui/zag/commit/693c99e4c432f9363aee4e231bb5771d34103293) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Rename `CarouselModel`'s `itemGroup` and
  `dragItemGroup` to `viewport` and `dragViewport`.
- Updated dependencies []:
  - @zag-js/core@2.0.0-next.6
  - @zag-js/vanilla@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6

## 2.0.0-next.5

### Minor Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`d072cd2`](https://github.com/chakra-ui/zag/commit/d072cd246a7cb89bd3f870dbdbbaf3df5309bf75) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `@zag-js/testing`: a model for every component
  (`SelectModel`, `MenuModel`, `DatePickerModel`, …) that drives and checks it through its DOM, with the same methods in
  Vitest (`/vitest`, `/dom`) and Playwright (`/playwright`).

  - Add `playwrightModel` and `domModel` to bind a model you write on `Model` to each runner.

  - Add `startMachine` and `mountMachine` (`/machine`) to test a machine with no markup, or with real elements and no
    framework.

  - Add `checkAccessibility` on every model, which runs axe-core on the component and its portalled parts.

  - Add `installDomShims` (`/dom`) to run models in jsdom or happy-dom.

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/vanilla@2.0.0-next.5
