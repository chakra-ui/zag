---
"@zag-js/i18n-utils": patch
---

- Fix `formatDate` throwing in every locale without an "AM" or "PM", such as `fr-FR` and `en-GB`.

- Fix `formatDate` formatting the letters of an inserted name, and skipping keys separated by one character.

- Fix `formatDate` using `timeZone` only for the zone name, and not for the date and time.

- Format only the requested part: `h` is `4` instead of `4 AM`, `a` is `AM` instead of `4 AM`, `G` is `AD` instead of the
  full date, and `H` is `4` instead of `04`.

- Fix `formatDate` ignoring the calendar and digits of the locale in numbers.
