---
"@zag-js/collection": patch
---

Fix Select and Listbox typeahead so typing `izm` finds `İzmir` and typing `ev` finds `Évora`. Matching ignores case and
accents according to the user's locale.
