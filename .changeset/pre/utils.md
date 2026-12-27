---
"@zag-js/utils": patch
---

- Export `colorFormats`, the supported color formats, so format selects don't hard-code them.

- Accept pasted grouped numbers like `1,234.56` when `useGrouping` is `false`.

- Accept pasted numbers in currency fields whose locale uses other separators, like `1.234,5` in `en-DE`.

- Accept a pasted minus sign in accounting currency fields.

- Reject numbers that mix spaces with another group mark, like `1 234,5` in `en-US`.

- Fix `isEqual` treating different dates, maps, sets and files as equal.
