# Agent bridge

`@zag-js/agent` lets an AI agent read and drive the Zag components on a page through tools, instead of reading the
accessibility tree and clicking. This note covers how it hears machines, how it reads and acts on the page, how it
reports what the user changed, how it plugs into WebMCP, and what we learned from similar work elsewhere.

## Shape

```text
core registry ──► agent ──► list / find / run, trackChanges / subscribe
  (every machine)  (descriptions)
                       └──► createTools ──► ui_run_steps / ui_list_components / ui_find_components / ui_get_user_changes, each with execute()
                                 ├──► a model SDK's tool loop (toolDefinitions on the server)
                                 └──► registerTools ──► document.modelContext (the browser's own agent)
```

- **Names.** The tools are WebMCP `ModelContextTool`s first: `createTools` returns them with
  `execute(input, { signal })`, so registering one with the browser or answering a model SDK's tool call is the same
  object. Names follow the MCP convention: snake_case, a verb, then what it acts on, under a domain prefix like
  Playwright MCP's `browser_` (`ui_run_steps`, `ui_list_components`, `ui_find_components`, `ui_get_user_changes`). Not a
  library prefix: on WebMCP they show as the site's own tools, and a model gains nothing from "zag". Without a prefix,
  the browser's agent called `list_components` first in 3 of 3 benchmark runs (5 calls); with `ui_` it went straight to
  `ui_run_steps` (3 calls). WebMCP refuses a second tool with a taken name, so `prefix` (`"billing_"`) replaces `ui_` to
  register a second agent's tools; Anthropic tool names allow `_` but not `.`. A step is `{ ref, action, value }`: only
  the splitter needed two arguments, and it takes `{ panel, size }`. Entries say `kind`, the word `find` and the
  descriptions already use.
- **Core** knows nothing about agents. It lists running machines and tells a listener when one changes.
- **Descriptions** (`packages/agent/src/components`) say how to read one machine and which api methods an agent may
  call. One per component, typed with `AgentDescriptor`. Apps describe their own machines with `defineAgentComponent`.
  Each is its own entry (`@zag-js/agent/tabs`), so it imports only its machine; the machines are optional peer
  dependencies. A single `components` entry would import machines the app never installed. `@zag-js/agent/all` is the
  opt-in for every one. A new description needs an entry in `package.json` and in `clean-package.config.json`.
- **The bridge** (`agent.ts`) turns the page into entries, finds the component a step names, asks before what needs
  approval, runs the step, and reports what the page kept.
- **The change feed** (`observe.ts`) reports what changed between the agent's turns.
- **WebMCP** (`webmcp.ts`) registers the tools with the browser's own agent.

## Core: the machine registry

`subscribeMachines({ onStart, onStop })` hears every machine on the page: the ones already running, then each one that
starts or stops. Adapters call `registerMachine(running)` when a machine starts and the returned function when it stops.
The registry lives on `globalThis` under `Symbol.for("zag-js.machine-registry")`, so two copies of core on one page
share it.

```ts
interface RunningMachine {
  machine: Machine
  getService(): Service // as of the last render
  subscribe(fn: VoidFunction): VoidFunction // after state or context changes, once the page has updated
}
```

- **A getter, not an object.** The first version handed listeners an object that adapters mutated. `getService()`
  returns the last committed service, so a listener never reads a render that hasn't reached the page.
- **`subscribe` fires after the page updates.** A listener can read the DOM and see the change. A call can come with
  nothing changed, so listeners compare what they read.
- **Lazy.** No adapter watches anything until something subscribes.

| Adapter        | How `subscribe` hears a change                                                       |
| -------------- | ------------------------------------------------------------------------------------ |
| React / Preact | Commit listeners, called from the layout effect that stores the committed service    |
| Vanilla        | Its own `subscribe`                                                                  |
| Vue            | A lazy `watch` on state and context, `flush: "post"`, created in the setup scope     |
| Solid          | A lazy `createRoot` + `createEffect`, compared against a baseline taken at subscribe |
| Svelte         | A lazy `$effect.root` + `$effect`, compared against a baseline taken at subscribe    |

Solid and Svelte run an effect's first pass later, so skipping the first run would swallow a change made in between.
They compare against a baseline instead.

We spiked a `reason` on each change (why the machine changed) and dropped it: the machines don't record one
consistently. Telling an agent's change from the user's needs only `source`, which the bridge knows on its own.

## Reading the page

`scan()` reads every running machine the bridge has a description for, plus plain text fields and buttons that no
described machine owns, into `Live` entries: ref, kind, label, row text, sections, state, items, actions.

- **Coverage.** 45 of the 65 machines are described, and a menubar needs no description, since each of its menus is a
  menu. An undescribed machine's buttons and text fields are read as plain ones (a clipboard's copy button, a toolbar's
  buttons); its hidden input never is. Left out on purpose, with nothing to set: avatar, meter, progress, number-flow,
  qr-code, marquee, presence, scroll-area, infinite-scroll, async-list, and field and fieldset, which only lend labels
  and state. Still to describe: toc, dnd, scheduler, image-cropper, signature-pad, toolbar.
- **Parts** are found through the anatomy, `scope.selector(part)`, as the machines find them. Ids are for ARIA and the
  `ids` prop can change them, so the bridge never builds or parses one. An item's value comes from its part's
  `data-value`, and every hidden input carries a `hiddenInput` part, so a machine's own inputs are never listed as plain
  fields. The `custom-ids` check covers this.
- **Refs** stay the same while an element stays on the page (a `WeakMap` from machine or element to `c<n>`), so a ref
  from one turn still works in the next.
- **Names** come from accessible names: `aria-labelledby`, `aria-label`, a label, a legend, or text. Zag's ARIA is
  already right, so an accessible page is an agent-ready one.
- **Sections** are tab panels, accordion items, labelled `<section>`s and fieldsets. A step can name one first, like
  `"Email > Deploy failures"`.
- **Closed places.** A component behind a closed tab or section is listed as `hidden`. One that unmounted with its
  section keeps its last value and is listed as `unmounted`. A step on either opens the section first.
- **Off limits.** `data-agent-hidden` and `aria-hidden` (except the one a modal puts on the page behind it) aren't
  listed. `data-agent-secret` and password fields are filled but read back as `"[redacted]"`. Disabled, read-only and
  inert components can't be changed.

## Acting

`run({ steps })` runs steps in order and stops at the first that fails or whose value the page refused, so a save placed
last runs only when every change took. One `run` goes at a time; a `find` waits behind it.

For each step, `run`:

1. Finds the component (`locate`): by words of its label, row text, an item, its kind, or a ref. When nothing on the
   page fits, it reopens the section a remembered component left with, or searches closed tabs and sections, opening
   each and putting it back.
2. Refuses a blocked component, and a value that changed since the agent last read it (below).
3. Asks `allow` (the caller's, for every step) and the user (for `data-agent-confirm`).
4. Calls the description's action, then checks the page kept what the action asked for (`Expected`). A refused or
   clamped value fails the step with what the page kept.

The result lists what was done, what changed, refused values, rows whose text changed, components removed and added, and
every field's value, so the agent needn't look again.

## Hearing changes between turns

A model only reads the page when it calls a tool. `createChangeFeed` in `observe.ts` reports each change to the
components the bridge describes, and `trackChanges` collects them for the agent's next turn.

- **Machines** report through `RunningMachine.subscribe`. The feed compares the description's state before and after,
  key by key.
- **Plain fields** report through `focusin` and `input` on the document.
- **Source.** While a `run` call goes, changes are the agent's. While `run` waits for the user to answer `allow`, they
  are the user's again, since the prompt may be on the page.
- **Hidden components** don't report, except a popup opening or closing. The rest shows in the next read.

The feed is shaped like `trackDrag`: one `state` with `phase: "idle" | "pressed"`, inputs (`PRESS`, `LIFT`, `SETTLED`,
`CHANGE`, `STOP`), and a single `send`.

- **A drag reports once.** While a pointer is pressed, changes are held by ref and key, keeping the first `previous`.
  They're released one task after the pointer lifts: every adapter renders within the lift's own task (synchronously or
  in a microtask), so the drag's last value is in by then.
- **Order holds.** An agent change releases what's held first, so the user's change comes before the agent's.
- **Secrets** are redacted when sent, not when held, so a held secret that changed isn't mistaken for one that didn't.

`createChangeLog` merges the feed for a turn: one entry per component and key, from its first value to its last; a key
back where it started drops out; past 100 it keeps the newest and counts the rest. The agent's own changes are left out,
since `run` already returned them.

### No stale overwrites

The bridge remembers each value the agent read, from `list`, `find`, a `run` result, or `trackChanges().take()`. A step
on a value that changed since then fails once with the new value:

```text
Plan is now "pro", changed since you last read it. If the task still wants this, run the step again.
```

The failure counts as reading it, so acting again runs. A step on a component the agent never read isn't checked: an
agent that plans from the task's words alone isn't slowed down. This follows Chrome's advice to tie consequential
actions to the state they were planned on and reject stale work.

## WebMCP

`registerTools(agent, { allow, debugging?, exposedTo? })` registers `createTools(agent)` with `document.modelContext`,
and does nothing where the browser has none. The returned function aborts the registration signal, which is how WebMCP
unregisters a tool: the spec has no `unregisterTool`.

- **`allow` is required.** We didn't write the browser's agent, so the app decides every step it asks for.
- **Annotations** live on `toolDefinitions`, with the spec's names. `readOnlyHint` on `ui_list_components` and
  `ui_get_user_changes` (not `ui_find_components`: `includeClosed` opens tabs), `untrustedContentHint` on all (labels
  are the page's text, which can hold what users wrote), `consequentialHint` on `ui_run_steps`.
- **Errors come back as results.** A thrown call reaches the browser's agent without its message.
- **`waitForToolsUntil`** tells the browser to wait for registration before it reads the page's tools.
- **Budgets.** Chrome's guidance is 500 characters per tool description, 150 per parameter and 1,500 per output. Detail
  lives in parameter descriptions and in error messages, which only show when they apply.

## Waiting on events, not durations

A wait should name what it waits for.

- **`waitFor(done)`** in an action checks after each change the machine reports, with a deadline. Editable waits for
  `api.editing` (a controlled edit starts only once the app passes `editingValue` back), tooltip and hover card for
  `api.open`, popover before pressing in its content.
- **A busy button** (`aria-busy`, `data-loading`, `data-pending`) is waited for with a mutation observer, up to 15
  seconds.
- **`ask`'s timeout** is a real deadline: how long the user has to answer (5 minutes by default).
- **`frames()`** (two animation frames) still follows a step before the page is read again. A step can change several
  machines and mount new ones, so there's no single machine to wait on, and a framework schedules an update made from
  code in a later task. In a hidden tab, where frames don't run, it falls back to a 32 ms timer, which is a guess.

## Testing

- **Checks** (`benchmarks/agent/checks`, `node checks/run.mjs`) drive real screens in Chromium. They wait on the thing
  itself: a change heard by a listener in the page, or a known change that comes after the one that mustn't happen,
  since changes arrive in order. Screens mount with `flushSync`, so the page is ready when `data-mounted` is set.
- **Real WebMCP.** The `webmcp` check opens its page in Chromium launched with `--enable-features=WebMCP` and calls the
  tools through `document.modelContext.getTools()` and `executeTool()`, as the browser's agent does: registration,
  annotations, results, a duplicate registration, cancelling while `allow` waits, and unregistering. The other checks
  put a stand-in `modelContext` in its place.
- **A model over WebMCP.** The bench's `zag-webmcp` row gives the model only the tools the page registered with
  `document.modelContext`, and runs each call through `executeTool()`. On Sonnet: 3/3 correct, about the same calls and
  tokens as `zag-agent`. `--video <dir>` records each run, with the tool calls shown on the page.
- **Mutation-test new checks.** Break the feature for a moment and see the check fail. That caught a password check that
  passed because nothing was ever reported.
- **The model benchmark** (`node harness/bench.mjs --only zag-agent`) runs the settings task with a real model. The
  baseline is 2 tool calls, about 1.1k characters read, about 15k tokens. Rerun it after changing a tool description:
  moving `ui_run_steps`'s example into the schema made the model save in a separate call until the save step was named
  in the `steps` description.

## What others do

Research from December 2026.

**WebMCP** ([draft](https://webmachinelearning.github.io/webmcp/),
[Chrome updates](https://developer.chrome.com/docs/ai/webmcp/updates))

- `document.modelContext.registerTool(tool, { signal, exposedTo })`, returning a promise. `execute(input, { signal })`.
  Annotations: `readOnlyHint`, `untrustedContentHint`, `consequentialHint`, `debugging`. Also `title`, `outputSchema`,
  `waitForToolsUntil`, and `toolchange` / `toolactivated` / `toolcancel` events.
- A declarative proposal turns forms into tools: `<form toolname tooldescription toolautosubmit>`,
  `SubmitEvent.agentInvoked` and `respondWith()`, and `:tool-form-active` / `:tool-submit-active`.
- The spec has no way for a page to tell the agent what changed: `toolchange` covers the tool list only, and "page
  observations" is non-normative and marked for rework. Our `changes` tool is one answer to that gap.
- Chrome's guidance: single-purpose tools, positive descriptions, validate strictly in code and loosely in schema,
  reject stale work, expose all tools or none, and keep within the character budgets above.

**MCP** has `destructiveHint` (true by default), `idempotentHint` and `openWorldHint`; WebMCP has `consequentialHint`
(false by default) instead. Both say agents can't rely on a site's annotations alone, which is why `allow` and
`data-agent-confirm` run in the page.

**Agents that read the page.** Playwright MCP sends accessibility snapshots with refs valid for one snapshot, and is
described as marking what changed since the last one. Others send only added elements. Our refs last across turns, and
`run`'s result is its own diff. Atlas asked sites for correct ARIA, which Zag already has.

**Libraries in the app.** CopilotKit lets the app expose its state to the agent and pauses a tool for the user's answer.
Stagehand caches its `act` steps and replays them without the model. Ours are named by label, not selector, so a plan
could be replayed the same way. Chrome's `use-webmcp-tool` (React) and VueUse's `useWebMCP` tie a tool's registration to
a component.

## Open

- `title` is set; `outputSchema` isn't, since `list` returns a top-level list. Adding one means changing its shape.
- Tell a retryable error ("Nobody answered in time") from a final one ("Approval required") in `run`'s result.
- A `data-agent-acting` attribute on the component a step works on, so an app can show the agent at work, like
  `:tool-form-active`.
- Declarative forms fill controls by `name`. Zag's hidden inputs mostly sync from the machine to the input, so a form
  tool may not reach the machine. Needs a spike.
- `registerTools` misses a `modelContext` that a polyfill adds later.
- Export the benchmark tasks in Chrome's `webmcp-evals` format.
- `frames()`'s hidden-tab timer: replace with waiting until no machine has changed for a task.
- Unit tests for `agent.ts` and `observe.ts`, beside the browser checks.
