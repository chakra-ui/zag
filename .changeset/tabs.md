---
"@zag-js/tabs": patch
---

- Fix the arrow keys, Home and End landing on tabs the page hides.
- Fix the indicator not following a tab that is shown or enabled after mount.
- Fix the selected tab staying out of view in a tab list that scrolls, on load or when the value is set from code.
- Fix the selected tab losing its pending pill in a hidden tab list on a scrolled page.
- Fix a late focus frame taking focus back from the field the user moved to.
