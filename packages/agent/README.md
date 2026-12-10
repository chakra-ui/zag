# @zag-js/agent

Gives an AI agent the Zag components on a page as tools: it reads each component's state and changes it through the
machine's own API, instead of reading the accessibility tree and clicking.

## Installation

```sh
npm i @zag-js/agent
```

## Usage

```ts
import { createAgent, createTools } from "@zag-js/agent"
import { selectAgent } from "@zag-js/agent/select"
import { tabsAgent } from "@zag-js/agent/tabs"

// Before your components mount, so it hears every machine as it starts.
const agent = createAgent({ components: [tabsAgent, selectAgent] })

// ui_run_steps, ui_list_components, ui_find_components and ui_get_user_changes, each with WebMCP's execute(input, { signal })
const tools = createTools(agent)
```

See the [agent tools guide](https://zagjs.com/agents/agent-tools) for approvals, the browser's own agent (WebMCP), and
describing your own machines.

## Contribution

Yes please! See the [contributing guidelines](https://github.com/chakra-ui/zag/blob/main/CONTRIBUTING.md) for details.

## Licence

This project is licensed under the terms of the [MIT license](https://github.com/chakra-ui/zag/blob/main/LICENSE).
