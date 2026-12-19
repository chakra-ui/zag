---
"@zag-js/codemod": minor
---

The v2 codemod now upgrades Phoenix LiveView code. In `.ex`, `.exs` and `.heex` files it turns `"data-scope" => "x", "data-part" => "y"` maps into `"data-x-y" => ""` and `data-scope="x" data-part="y"` in HEEx templates into `data-x-y`, and reports scope or part values it can't pair up. It skips `deps` and `_build`.
