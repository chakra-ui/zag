---
"@zag-js/utils": patch
---

- Add `mirrorAngle()`, `snapAngleToStep()`, `getLastAngle()` and `moveAngle()` to `@zag-js/utils/geometry`.

- Add `toAsciiDigits` to convert a locale's numerals to ASCII digits, and `parseDateParts` to read a full date written
  the way a locale writes it.

- Add support for month names, ISO dates, other separators and years with an era to `parseDateString`, and a `calendar`
  argument.

- Fix `createNumberParser` refusing a decimal point in locales that don't group with it, like `sv-SE` and `fr-FR`.

- Improve the speed of `getMonthNames` and `getDateRangePreset`.

- Fix `formatDate` using `timeZone` only for the zone name, and ignoring the locale's calendar and digits in numbers.

- Fix reading typed dates with the separators shown in `it-CH` and `te`, and without the year suffix in `bg` and `mk`.

- Fix paging past `min` or `max` leaving the focused date out of view.

- Fix `highlightWord` highlighting only part of a word when a shorter query that starts it is listed first, and not
  matching `İ` when searching for `i` with `ignoreCase`.

- Fix dropped folders losing the files in their subfolders, and one unreadable file stopping the rest.

- **JSON Tree**: Fix entries of a `Map`, `Headers`, `FormData` or `URLSearchParams` sharing or taking over another
  entry's node value. Saved expanded or selected values for these entries no longer match.

- **JSON Tree**: Fix throwing on invalid dates, a `stack` that isn't a string, a `constructor` named like a typed array,
  map keys without a prototype, and React element props that can't become a string.
