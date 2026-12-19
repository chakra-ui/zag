---
"@zag-js/number-input": patch
"@zag-js/utils": patch
---

- Fix the visible input not joining the form set by `form`, so its validation ran against the wrong form.
- Accept a pasted number grouped the locale's way, such as `1,234.56`, when `formatOptions.useGrouping` is `false`. The
  input still shows it ungrouped.
- Accept a plain number pasted into a currency field whose locale writes currency with other separators, such as
  `1.234,5` in an `en-DE` dollar field.
- Accept a pasted minus sign in an accounting currency field.
- Reject a number that mixes spaces with another group mark, such as `1 234,5` in `en-US`, instead of reading it as
  `12345`.
- Fix a late focus frame taking focus back from the field the user moved to.
