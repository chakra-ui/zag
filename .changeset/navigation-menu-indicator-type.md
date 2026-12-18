---
"@zag-js/navigation-menu": minor
---

`getIndicatorProps` takes an optional `type`. Pass `{ type: "trigger", value }` for an icon inside a trigger, like a
chevron: it carries that trigger's own `data-state`, `data-orientation` and `data-disabled`, so it can rotate without
parent selectors. The list indicator is the default and now gets `data-type="list"`.
