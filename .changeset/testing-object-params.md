---
"@zag-js/testing": patch
---

- **Breaking:** Make methods that take two values take an object, like `fillInput({ index: 0, value: "1" })` instead of
  `fillInput(0, "1")`:
  - `PinInputModel`: `fillInput`, `seeInputValue`, `seeInputMode`, `seeInputAutocomplete` and `seeInputEnterKeyHint`.
  - `SplitterModel`: `seePanelWidth`, `seeResizeTriggerValue`, `seeResizeTriggerMinValue` and
    `seeResizeTriggerOrientation`.
  - `SchedulerModel`: `seeNumberOfEvents`, `seeNumberOfSeriesEvents`, `seeSeriesDates`, `seeEventInResource` and
    `dontSeeEventInResource`.
  - `ColorPickerModel`: `clickChannelSliderTrack`, `dragChannelSliderThumb` and `seeChannelSliderThumbAt`.
