# @zag-js/date-utils

## 1.50.1

### Patch Changes

- [`1b3d9c6`](https://github.com/chakra-ui/zag/commit/1b3d9c6fa2f97193945e566a7cfaa83e79ee3376) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix Date Picker rejecting typed dates or changing the selected
  date on blur in `it-CH`, `te`, `bg`, and `mk`.

- [`48139cf`](https://github.com/chakra-ui/zag/commit/48139cfec8635e278396e62955b90d5e0292a91d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix pasting or typing an ISO date like `2024-01-15` selecting
  another day.
  - Fix text that isn't a date selecting the focused day. The input goes back to the selected date, or to empty.
  - Fix the year changing when leaving the input in locales with Buddhist years, like `th-TH`.
  - Fix letters being blocked in the input when a custom `parse` accepts them.
  - Add support for typing dates with month names, other separators, the locale's own digits, and years with an era.
  - Improve rendering speed by working out today's date, the visible month and the date formatters once per render.

## 1.50.0

No changes in this release.

## 1.49.5

No changes in this release.

## 1.49.4

No changes in this release.

## 1.49.3

### Patch Changes

- [#3809](https://github.com/chakra-ui/zag/pull/3809)
  [`cfbeaaf`](https://github.com/chakra-ui/zag/commit/cfbeaaf3a4b35ddc3958a30aa1027c9fed5c59f9) Thanks
  [@sikhunit10](https://github.com/sikhunit10)! - - Fix the `thisWeek` and `lastWeek` range presets ignoring
  `startOfWeek`.

## 1.49.2

No changes in this release.

## 1.49.1

### Patch Changes

- [#3733](https://github.com/chakra-ui/zag/pull/3733)
  [`2c886b6`](https://github.com/chakra-ui/zag/commit/2c886b6b92aff16d71f350d3fe1e4d90094f9593) Thanks
  [@yucheng-du](https://github.com/yucheng-du)! - - Fix non-Gregorian month labels shifting to the previous month when
  the focused date is the first of the month.

## 1.49.0

### Patch Changes

- [#3679](https://github.com/chakra-ui/zag/pull/3679)
  [`2b69503`](https://github.com/chakra-ui/zag/commit/2b6950371da7e8c67cc553440f7c04a1047d9a2a) Thanks
  [@KooYS](https://github.com/KooYS)! - - Fix the date picker week number showing `53` instead of `1` for weeks starting
  in late December (e.g. Dec 30, 2024).

## 1.48.0

No changes in this release.

## 1.47.0

No changes in this release.

## 1.46.0

No changes in this release.

## 1.45.0

## 1.44.0

### Patch Changes

- [`ac82db1`](https://github.com/chakra-ui/zag/commit/ac82db13c5db8dce8547f0582e38bf2cc7b62ec0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix year cells being disabled when they fall outside the decade
  currently in view, even with no `min` or `max` set. Only `min` and `max` decide whether a year can be selected now.
  Cells outside the visible decade still get `data-outside-range` for styling, and remain excluded from the hovered
  range in a year range picker.

  Also fix `End` in the year view focusing two years past the last cell in the grid.

  **Breaking:** `getDecadeRange` from `@zag-js/date-utils` no longer accepts the `{ strict }` option and always returns
  the ten years of the decade. It previously returned twelve by default, which is what put `End` out of bounds. Drop the
  option if you were passing `{ strict: true }`; there is no replacement for the twelve-year form.

## 1.43.3

## 1.43.2

## 1.43.1

## 1.43.0

## 1.42.0

### Patch Changes

- [`ac7a81a`](https://github.com/chakra-ui/zag/commit/ac7a81a3fcae86500cdf15703118318570f976d5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Allow typing dates using the locale's native numerals (e.g.
  Arabic-Indic `٠-٩`, Devanagari `०-९`) in addition to ASCII digits. Latin-locale behavior is unchanged.

## 1.41.2

## 1.41.1

## 1.41.0

### Patch Changes

- [`6dbc33a`](https://github.com/chakra-ui/zag/commit/6dbc33aceee09aba5cfe036a128b9efc76a442d0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix date input min/max handling to preserve entered segments while
  editing. Values are now clamped segment-by-segment on blur, so `06/15/1999` with min `2000-01-01` becomes `06/15/2000`
  instead of snapping to `01/01/2000`.

  Add `constrainSegments` to `@zag-js/date-utils` for segment-wise min/max clamping.

- [`8715c64`](https://github.com/chakra-ui/zag/commit/8715c64306f62219e53c9cdbd3695607d50406a4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where the date input was not writable in locales whose
  date format separator contains more than one character (e.g. `cs-CZ`, `sk-SK`, `hu-HU`, `ko-KR` which use `". "`)

## 1.40.0

### Patch Changes

- [`00809cd`](https://github.com/chakra-ui/zag/commit/00809cd3adeb17d4c10efd5a91d87b903d13d05b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `isDateEqual` to consider time components of
  `CalendarDateTime` and `ZonedDateTime` values.

  This ensures `onValueChange` fires correctly when time segments change in the date input.

- [`8181b98`](https://github.com/chakra-ui/zag/commit/8181b98c75305a037958eedf42cd13c95a6b439c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove unsupported `"month"` and `"year"` values from
  `DateGranularity` type

## 1.39.1

## 1.39.0

## 1.38.2

## 1.38.1

## 1.38.0

## 1.37.0

## 1.36.0

## 1.35.3

## 1.35.2

## 1.35.1

## 1.35.0

### Minor Changes

- [`4ac700a`](https://github.com/chakra-ui/zag/commit/4ac700a89ae1150aef9d0cd2a878e724052d4828) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add non-Gregorian calendar support via `createCalendar` prop
  - Support Persian, Buddhist, Islamic, Hebrew, and other calendar systems
  - Month names, year ranges, formatters, and navigation now respect the active calendar

## 1.34.1

## 1.34.0

### Minor Changes

- [`75788b9`](https://github.com/chakra-ui/zag/commit/75788b974d75812f13862990da3ddc1715a9849d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `showWeekNumbers` support to the date picker. When enabled,
  the day view displays an ISO 8601 week number column. Added `getWeekOfYear` to date-utils for week number calculation.

### Patch Changes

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

- [`8a02d5c`](https://github.com/chakra-ui/zag/commit/8a02d5c2785a4c1359204c092de3d63445257203) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **Date Picker**: Export `DateValue` type locally instead of
  re-exporting from `@internationalized/date`, since that package doesn't export this type in v3.10.0+

## 1.33.1

## 1.33.0

## 1.32.0

## 1.31.1

## 1.31.0

## 1.30.0

## 1.29.1

## 1.29.0

## 1.28.0

## 1.27.1

## 1.27.0

## 1.26.5

## 1.26.4

## 1.26.3

## 1.26.2

## 1.26.1

## 1.26.0

## 1.25.0

## 1.24.2

### Patch Changes

- [#2717](https://github.com/chakra-ui/zag/pull/2717)
  [`05bf37a`](https://github.com/chakra-ui/zag/commit/05bf37aeb332f3666aa8cb4d586481b7a60a9374) Thanks
  [@colinlienard](https://github.com/colinlienard)! - Fix issue where quarter presets returns incorrect date

- [`9181889`](https://github.com/chakra-ui/zag/commit/91818897e1e1e95b5ebc8b5ea9f73a66c2f96ed0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where year range picker doesn't show the hovered range

## 1.24.1

## 1.24.0

## 1.23.0

## 1.22.1

## 1.22.0

## 1.21.9

## 1.21.8

## 1.21.7

## 1.21.6

## 1.21.5

## 1.21.4

## 1.21.3

## 1.21.2

## 1.21.1

## 1.21.0

## 1.20.1

## 1.20.0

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

## 1.19.0

## 1.18.5

## 1.18.4

## 1.18.3

## 1.18.2

## 1.18.1

## 1.18.0

## 1.17.4

## 1.17.3

## 1.17.2

## 1.17.1

## 1.17.0

## 1.16.0

## 1.15.7

## 1.15.6

## 1.15.5

## 1.15.4

## 1.15.3

## 1.15.2

## 1.15.1

## 1.15.0

## 1.14.0

## 1.13.1

## 1.13.0

## 1.12.4

## 1.12.3

## 1.12.2

## 1.12.1

## 1.12.0

## 1.11.0

## 1.10.0

## 1.9.3

## 1.9.2

## 1.9.1

## 1.9.0

## 1.8.2

## 1.8.1

## 1.8.0

## 1.7.0

## 1.6.2

## 1.6.1

## 1.6.0

## 1.5.0

## 1.4.2

## 1.4.1

## 1.4.0

## 1.3.3

## 1.3.2

## 1.3.1

## 1.3.0

### Patch Changes

- [`4aae066`](https://github.com/chakra-ui/zag/commit/4aae066082dd5495493273583e7316d512740cde) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for `api.getViewProps`.
  - Add `visibleRangeText` property to `api.offset()` return value.

## 1.2.1

## 1.2.0

## 1.1.0

## 1.0.2

## 1.0.1

## 1.0.0

## 0.82.2

## 0.82.1

## 0.82.0

## 0.81.2

## 0.81.1

## 0.81.0

## 0.80.0

## 0.79.3

## 0.79.2

## 0.79.1

## 0.79.0

## 0.78.3

## 0.78.2

## 0.78.1

## 0.78.0

## 0.77.1

## 0.77.0

## 0.76.0

## 0.75.0

## 0.74.2

## 0.74.1

### Patch Changes

## 0.74.0

## 0.73.1

## 0.73.0

## 0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

## 0.70.0

## 0.69.0

## 0.68.1

### Patch Changes

- [#1845](https://github.com/chakra-ui/zag/pull/1845)
  [`16cde4d`](https://github.com/chakra-ui/zag/commit/16cde4dcf48a6e9bf300edc23c115ff09534ffd2) Thanks
  [@anubra266](https://github.com/anubra266)! - Fix issue where partial YY format in date string was not parsed
  correctly.

## 0.68.0

## 0.67.0

### Patch Changes

- [`b2e9a6e`](https://github.com/chakra-ui/zag/commit/b2e9a6e8255799b164a2ec26b813159167a714ca) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `getWeekDays` has incoherent behavior when both
  locale and `startOfWeekProp` are set

## 0.66.1

## 0.66.0

## 0.65.1

## 0.65.0

## 0.64.0

## 0.63.0

## 0.62.1

## 0.62.0

## 0.61.1

## 0.61.0

## 0.60.0

## 0.59.0

## 0.58.3

## 0.58.2

## 0.58.1

## 0.58.0

## 0.57.0

## 0.56.1

## 0.56.0

## 0.55.0

## 0.54.0

## 0.53.0

## 0.52.0

## 0.51.2

## 0.51.1

## 0.51.0

## 0.50.0

## 0.49.0

## 0.48.0

## 0.47.0

## 0.46.0

## 0.45.0

## 0.44.0

## 0.43.0

## 0.42.0

## 0.41.0

### Minor Changes

- [`d19851a`](https://github.com/chakra-ui/zag/commit/d19851adf36ee291b8e3284def27700864304a50) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `formatDate` and `formatList` functions that use
  the underlying `Intl.*` implementations

## 0.40.0

## 0.39.0

## 0.38.1

## 0.38.0

## 0.37.3

## 0.37.2

## 0.37.1

## 0.37.0

## 0.36.3

## 0.36.2

## 0.36.1

## 0.36.0

## 0.35.0

### Patch Changes

- [#1209](https://github.com/chakra-ui/zag/pull/1209)
  [`2b3edb1`](https://github.com/chakra-ui/zag/commit/2b3edb14d2e892ea70e289b54ba83fcd71e1bcab) Thanks
  [@zhengkyl](https://github.com/zhengkyl)! - Fix issue where date picker does not show correct number of weeks when
  `startOfWeek` is set

## 0.34.0

## 0.33.2

## 0.33.1

## 0.33.0

## 0.32.1

## 0.32.0

## 0.31.1

## 0.31.0

## 0.30.0

## 0.29.0

## 0.28.1

## 0.28.0

## 0.27.1

## 0.27.0

## 0.26.0

## 0.25.0

## 0.24.0

## 0.23.0

## 0.22.0

## 0.21.0

## 0.20.0

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

## 0.19.1

## 0.19.0

## 0.18.0

## 0.17.0

## 0.16.0

## 0.15.0

## 0.14.0

## 0.13.0

## 0.12.0

## 0.11.2

## 0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

## 0.10.5

## 0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

## 0.10.2

## 0.10.1

## 0.10.0

## 0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

## 0.9.0

### Patch Changes

- [`9d7c3bbe`](https://github.com/chakra-ui/zag/commit/9d7c3bbed06e44897a7fc2bfc16cd71ba9fc26df) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove `null` from getDaysInWeek

## 0.5.0

### Patch Changes

- [`7f4b6e45`](https://github.com/chakra-ui/zag/commit/7f4b6e4566f8015e9d258852330d3f4d32bc5757) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Refactor to use `CalendarDateTime` instead of `CalendarDate` to
  match the native date functionality.
  - Improve input event handling to only allow valid characters and separators.

## 0.1.4

### Patch Changes

- [`7f9c16a4`](https://github.com/chakra-ui/zag/commit/7f9c16a4257b9a022c3bfc9d736108b1d0f55a2e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `formatDate` function to allow formatting a date to specific
  string format (e.g. `YYYY-MM-DD`, `DD/MM/YYYY`)

## 0.1.3

### Patch Changes

- [#565](https://github.com/chakra-ui/zag/pull/565)
  [`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Simplify date picker utilities and machine

- [`fefa5098`](https://github.com/chakra-ui/zag/commit/fefa5098f400ee6b04e5636c8b0b016dca5b2360) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump `@internationalized/date` dependency

## 0.1.2

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

## 0.1.1

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

## 0.1.0

### Minor Changes

- [#467](https://github.com/chakra-ui/zag/pull/467)
  [`de1af599`](https://github.com/chakra-ui/zag/commit/de1af599a515d2b0d09ee7c5d92835088ae05201) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release
