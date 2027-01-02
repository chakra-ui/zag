---
"@zag-js/testing": patch
---

- **Breaking:** Make model methods that take two values take one object:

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
  in the popover model. In the drawer model, `backdrop`, `grabber` and `closeTrigger` are now getters. This only affects
  models that extend them.

- **Breaking:** Remove `typeInInput()` from the combobox, date picker, editable and number input models. Focus the
  input, then call `type()`.

- **Breaking:** Remove `CascadeSelectModel`, since `@zag-js/cascade-select` is removed.

- **Breaking:** Custom drivers need to implement `commitComposition()`, `flick()`, `movePointerTo()`, `paste()`,
  `pressPointer()`, `resetForm()`, `selectOption()` and `setComposition()`, and to find `sameId` and `firstOf` targets.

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
    `wheelViewport()`, `focusNextTrigger()`, `focusPreviousTrigger()`, `waitForScrollSettle()`, `grabScrollPosition()`,
    and checks for the scroll position, slides and triggers.

  - **Clipboard**: `clickLabel()`, `seeInputSelection()`, `seeInputIsFocused()` and `seeTriggerLabel()`.

  - **Color picker**: `clickLabel()`, `clickFormatTrigger()`, `clickEyeDropperTrigger()`, `clickArea()`,
    `pressAreaAt()`, `moveAreaPointerTo()`, `pressChannelSliderAt()`, `moveChannelSliderPointerTo()`, checks for the
    thumbs and channel inputs, and support for vertical sliders.

  - **Combobox**: `blurInput()`, `unhoverItem()`, `rightClickItem()`, `seeFormValue()` and `dontSeeInputIsDisabled()`.

  - **Date input**: `clickLabel()`, `seeSegmentValue()`, `seeSegmentValueText()`, `seeSegmentRange()` and
    `seeSegmentIsInvalid()`.

  - **Date picker**: `selectMonth()`, `selectYear()`, `clickInput()`, `clickViewTrigger()`, `clickPreviousTrigger()`,
    `clickOutsideDayCell()`, and checks for days, the table name and the triggers.

  - **Dialog**: `pressContent()`, `movePointerOutside()`, `seeInContent()`, `seeContentRole()`, `seeContentIsFocused()`,
    `seeContentIsLabelled()`, `seeTriggerIsExpanded()`, `seeTriggerIsCurrent()`, and support for dialogs without a
    trigger.

  - **Drawer**: `dragSwipeArea()`, `touchSwipeSwipeArea()`, `clickSwipeArea()`, `waitForContentAnimations()` and
    `seeFocusInside()`.

  - **Drag and drop**: `pressDragHandle()`, `movePointerTo()` with an `offset`, `seeDropDepth()`,
    `seeDragHandleIsFocused()` and the `on` placement.

  - **Slider**: `clickLabel()`, `rightClickControl()`, `pressPointerAt()`, `movePointerTo()`, `steps` for `dragThumb()`,
    and checks for the slider's focus and the thumb's range, focus ring and states.

  - **Switch**: `seeIsReadOnly()`, `seeIsRequired()` and `force` for `click()`.

  - **Tags input**: `seeLabelIsFocused()`, `dontSeeLabelIsFocused()`, `seeInputIsDisabled()` and
    `dontSeeInputIsDisabled()`.

  - **Tree view**: `seeNodes()`, `seeNodeLevel()`, and loading, checkbox and expand trigger methods.

- Make the carousel model's `dragViewport()` rest before it releases, so it never counts as a flick.

- Fix the drag and drop model's `dragItemTo` and `pressDragHandle` for items without a drag handle.

- Add `seeInputIsInvalid` and `dontSeeInputIsInvalid` to the date picker model.
