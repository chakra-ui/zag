---
"@zag-js/agent": minor
---

Add `agent.inspect()`, which returns every component on the page as `{ entry, el }`: its entry and the element it was
found by, for an app's own tooling, like an overlay that outlines each one. It isn't capped like `list`, and it doesn't
count as the agent reading the values, so a step on a value the user changed since the agent's last read still fails
once.
