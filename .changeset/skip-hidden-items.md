---
"@zag-js/dom-query": patch
"@zag-js/menu": patch
"@zag-js/tabs": patch
"@zag-js/toggle-group": patch
"@zag-js/navigation-menu": patch
"@zag-js/tags-input": patch
---

- Fix the arrow keys, Home, End and typeahead in menu, tabs, toggle group, navigation menu and tags input landing on items the page hides with `hidden`, `display: none` or `inert`.
- Fix the tabs indicator not following a tab that is shown or enabled after mount.
- Add `isElementHidden` to check whether the page hides an element.
