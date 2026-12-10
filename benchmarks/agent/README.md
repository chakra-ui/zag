# Agent benchmark

How much work does it take an AI agent to use a screen built with Zag? The same settings screen, built from Zag machines
with `@zag-js/react` in [`src/screens/react-zag.tsx`](src/screens/react-zag.tsx), is driven three ways:

| Tools         | What the agent gets                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Browser tools | The accessibility tree, click, type and press a key, following the Playwright MCP server's tools                                  |
| Agent tools   | `ui_run_steps`, `ui_list_components`, `ui_find_components` and `ui_get_user_changes` from [`@zag-js/agent`](../../packages/agent) |
| WebMCP        | The same agent tools, listed and called through the browser's `document.modelContext`                                             |

## Results

With Sonnet through Claude Code, on the React screen. Every run was correct. The Vue, Svelte and Solid screens take the
same 2 calls with agent tools. Medians of three runs: browser tools on December 7, agent tools and WebMCP on December
10, 2026.

### Closed panels unmount (`--panels unmount`, the default)

The screen renders a tab or accordion item only while it's open.

| Tools         | Tool calls | Text read | Time | Tokens | Cost   |
| ------------- | ---------- | --------- | ---- | ------ | ------ |
| Browser tools | 18         | 38.5k     | 33 s | 268.0k | $0.123 |
| Agent tools   | 2          | 1.2k      | 12 s | 16.3k  | $0.014 |
| WebMCP        | 3          | 2.8k      | 17 s | 24.1k  | $0.020 |

### Closed panels stay, hidden (`--panels keep`)

Closed tabs and accordion items stay in the page with `hidden`, as Zag's content parts do by default.

| Tools         | Tool calls | Text read | Time | Tokens | Cost   |
| ------------- | ---------- | --------- | ---- | ------ | ------ |
| Browser tools | 18         | 38.4k     | 32 s | 267.9k | $0.122 |
| Agent tools   | 2          | 1.2k      | 12 s | 16.4k  | $0.014 |

With agent tools, the agent plans the whole task from its words without looking at the page: one `ui_run_steps` with
every change and the save, then `done`, in either panel mode. When nothing on the page fits a step's name, the step
looks behind closed sections and other tabs, opening them one at a time, and puts them back when the component isn't
there.

Cost is what Claude Code reports at API prices. On a Claude subscription, runs count against its usage limits instead.

## The task

The screen has three tabs, 24 members with a menu on every row, a confirm dialog and an accordion of switches. The agent
is asked to:

- rename the project to Atlas
- set the visibility to Internal
- make Priya Shah an admin
- remove Tom Becker and confirm
- in Email, turn Deploy failures on and Weekly digest off, and leave Slack alone
- save

A run is correct when the page saved once, with exactly those changes.

## Run it

You need the [Claude Code CLI](https://claude.com/claude-code), signed in, and Chromium for Playwright
(`pnpm exec playwright install chromium`). Each run starts one Claude Code agent, which is billed to your account.

```sh
pnpm install
pnpm --filter zag-agent-benchmark bench
pnpm --filter zag-agent-benchmark bench --runs 3 --headless
```

| Flag          | Default   |                                                                                        |
| ------------- | --------- | -------------------------------------------------------------------------------------- |
| `--framework` | `react`   | `react`, `vue`, `svelte` or `solid`. Only React has the browser tools row.             |
| `--runs`      | `1`       | How many times to run every row.                                                       |
| `--model`     | `sonnet`  | Any model the Claude Code CLI takes.                                                   |
| `--panels`    | `unmount` | `unmount` or `keep`: whether closed tabs and accordion items stay in the page, hidden. |
| `--only`      |           | Rows to run, comma-separated, like `zag-agent,zag-webmcp`. Every row by default.       |
| `--headless`  |           | Run without windows.                                                                   |
| `--width`     | `480`     | The width of each window.                                                              |
| `--out`       |           | Where to write results. A temporary folder.                                            |

Results go to `results.json`, with every tool call an agent made in `calls.jsonl` beside it: its arguments, and the text
it returned, under `output`. Set `CHROMIUM` to use a browser of your own.

To look at a screen by hand, run `pnpm --filter zag-agent-benchmark dev` and open
`http://localhost:5410/?screen=react-zag`, or `vue-zag`, `svelte-zag` and `solid-zag`. Add `&panels=keep` to keep closed
panels in the page. Add `&agent` to put the agent tools on the page as `window.__agent`.

## Checks

Scripted Playwright checks of `@zag-js/agent`, with no model and no Claude usage. Each drives a screen in
[`src/screens`](src/screens) that isn't part of the benchmark:

```sh
node checks/run.mjs            # every check
node checks/run.mjs rejects    # one group
```

The task, closed panels, refused values and user changes also run against the same screens in Vue, Svelte and Solid,
whose updates land on their own schedules:

```sh
node checks/run.mjs vue:task vue:changes   # one framework's groups
```

## What is measured

- **Tool calls:** every call the agent made, including the last one, `done`.
- **Text read:** the characters the tools returned.
- **Time:** from the agent's start to its last message.
- **Tokens and cost:** what Claude Code reported for the run.
- **Correct:** whether the page saved once with the right values.

## Add a screen

Write it in `src/screens/<framework>-zag.tsx` with the same labels as the others, report the save through `save` from
[`src/settings.ts`](src/settings.ts), and add a row to `frameworks` in [`harness/bench.mjs`](harness/bench.mjs).
