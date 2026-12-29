---
"@zag-js/testing": patch
---

- **Breaking:** Remove `typeInInput()` from the combobox, date picker, editable and number input models. Focus the
  input, then call `type()`.
- **Breaking:** Rename model methods so they all follow the same pattern:

  | Model                      | Before                              | After                                                                    |
  | -------------------------- | ----------------------------------- | ------------------------------------------------------------------------ |
  | Dialog                     | `seeCloseIsFocused()`               | `seeCloseTriggerIsFocused()`                                             |
  | Password input             | `seeVisibilityTriggerPressed(bool)` | `seeVisibilityTriggerIsPressed()`, `dontSeeVisibilityTriggerIsPressed()` |
  | Rating group               | `seeItemIsFocusable()`              | `seeItemIsTabbable()`                                                    |
  | Rating group               | `dontSeeItemIsFocusable()`          | `dontSeeItemIsTabbable()`                                                |
  | Scheduler                  | `clickMoreEvents()`                 | `clickMoreEventsTrigger()`                                               |
  | Scheduler                  | `seeEventCount()`                   | `seeNumberOfEvents()`                                                    |
  | Scheduler                  | `seeSeriesCount()`                  | `seeNumberOfSeriesEvents()`                                              |
  | Scroll area                | `wheelViewport(deltaY)`             | `wheelViewport({ deltaY })`                                              |
  | Scroll picker              | `seeAtRest()`                       | `seeIsAtRest()`                                                          |
  | Scroll picker              | `seeItemCentered()`                 | `seeItemIsCentered()`                                                    |
  | Scroll picker              | `wheel(deltaY)`                     | `wheelViewport({ deltaY })`                                              |
  | Segmented control, toolbar | `seeItemIsTabStop()`                | `seeItemIsTabbable()`                                                    |
  | Toolbar                    | `dontSeeItemIsTabStop()`            | `dontSeeItemIsTabbable()`                                                |

- Add `paste()` to every model.
