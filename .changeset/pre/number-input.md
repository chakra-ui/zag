---
"@zag-js/number-input": patch
---

- Accept pasted grouped numbers like `1,234.56` when `useGrouping` is `false`.

- Accept pasted numbers in currency fields whose locale uses other separators, like `1.234,5` in `en-DE`.

- Accept a pasted minus sign in accounting currency fields.

- Reject numbers that mix spaces with another group mark, like `1 234,5` in `en-US`.

- Fix the visible input not joining the form set by `form`.

- Fix a late focus frame stealing focus from the field the user moved to.

- Fix a read-only field changing its value on blur.

- Fix the scrubber showing the resize cursor when read-only.
