# Testing machines

**Status**: pilot built in `packages/testing` with switch, dialog and select models. See
[Pilot results](#pilot-results).

`@zag-js/testing` is one public package for testing components built on Zag, in our repo and in users' apps. It ships a
model per component that drives and checks the component through its DOM. The same model runs in Vitest, in Playwright,
and directly in a browser.

```ts
// Vitest + Testing Library, against the user's own <CountrySelect>
import { SelectModel } from "@zag-js/testing/vitest"

render(<CountrySelect />)
const select = new SelectModel(screen.getByTestId("country"))

await select.clickTrigger()
await select.selectOption("Nigeria")
await select.seeValue(["NG"])
await select.dontSeeContent()
```

```ts
// Playwright, against the user's running app
import { SelectModel } from "@zag-js/testing/playwright"

const select = new SelectModel(page.getByTestId("country"))
await select.clickTrigger()
await select.selectOption("Nigeria")
await select.seeValue(["NG"])
```

```ts
// Storybook play function, a dev page, or the browser console: no test runner needed
import { SelectModel } from "@zag-js/testing/dom"

const select = new SelectModel({ label: "Country" })
await select.clickTrigger()
await select.seeContent()
```

Same class name, same methods, same assertions. Only the import path changes.

## Why

**For users.** Testing a component built on Zag today means learning its DOM: which element is the trigger, where the
portalled content lives, which attribute says an item is highlighted, when an animation has finished. Those details
belong to Zag and can change between versions. A model hides them behind actions a user understands, and stays correct
because it ships with the machines.

**For us.**

- 20 machine test files build their own `VanillaMachine` + `connect` setup, 11 write their own `act()`, and 15 copy the
  same `normalizeProps` line
- `e2e/models` already holds page objects for every component, but they only work in Playwright, only against our
  example pages, and share nothing with unit tests
- Moving those page objects into the package makes our e2e suite the test suite of a public API

**Versioning.** All `@zag-js/*` packages release at the same version, so `@zag-js/testing@x` always matches the machines
at `x`. An anatomy change updates its model in the same PR.

## Prior art

| Library                    | What we take                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| Angular CDK harnesses      | One harness per component, swappable environments as subpaths, `with()` filters, actions + queries      |
| React Aria test utils      | `interactionType` (mouse, keyboard, touch) per tester and per call; an `advanceTimer` hook              |
| CodeceptJS                 | `see` / `dontSee` retrying assertions, swappable backends, a log of every step, extendable page objects |
| Testing Library            | Act like a user; full event sequences (user-event) over single events (fireEvent)                       |
| Storybook `storybook/test` | Every awaited step shows in the interactions panel, so `/dom` must run without a test runner            |
| Vitest browser mode        | `userEvent` from `vitest/browser` drives the real browser through CDP or WebDriver                      |
| AI SDK `ai/test`           | Test helpers ship with the library they test                                                            |

## Package layout

```
@zag-js/testing              models defined once, patterns, explore, configure, types (no runner imports)
@zag-js/testing/dom          models bound to the DOM driver; runs anywhere there is a document (no runner imports)
@zag-js/testing/vitest       re-exports /dom; uses vitest/browser input in browser mode, vi timers when faked
@zag-js/testing/playwright   models bound to the Playwright driver
@zag-js/testing/machine      startMachine / mountMachine: harness for raw machines (our tests, custom adapters)
```

`vitest` and `@playwright/test` are optional peer dependencies; each entry point imports only its own. `/dom` has no
peers and no Node imports, so it loads in a browser like any other ESM module.

| Entry         | Runs in                                                                     | Finds elements with | Waits with                                  |
| ------------- | --------------------------------------------------------------------------- | ------------------- | ------------------------------------------- |
| `/dom`        | jsdom / happy-dom, a real browser page, Storybook play functions, a console | `Element` queries   | retry loop on `data-state` and animations   |
| `/vitest`     | Vitest or Jest with jsdom / happy-dom, Vitest browser mode                  | `Element` queries   | same as `/dom`                              |
| `/playwright` | Playwright test                                                             | `Locator`           | Playwright's auto-wait and `expect` retries |
| `/machine`    | Vitest                                                                      | `Element` queries   | microtask flush after each `act`            |

No custom Vitest matchers: models already assert, and a second assertion style is more to maintain.

## Configuration

```ts
import { configure } from "@zag-js/testing"

configure({
  interactionType: "mouse", // "mouse" | "keyboard" | "touch"
  timeout: 1000, // how long assertions retry and actions wait for their target
  advanceTimers: (ms) => vi.advanceTimersByTimeAsync(ms), // when the test fakes timers
  input: userEvent, // optional input adapter, /dom only
})
```

Every option can also be set per model (`new SelectModel(root, { interactionType: "keyboard" })`) and per call
(`select.selectOption("Nigeria", { interactionType: "keyboard" })`). A keyboard `selectOption` opens with Enter, moves
the highlight with ArrowDown and presses Enter; a mouse one clicks. The same test written once checks both paths.

### Input in the browser

Events dispatched from page script are untrusted, and some browser behavior (focus on click, native pointer details)
only follows trusted input. The DOM driver's input, in order of preference:

1. An `input` adapter when given: `userEvent` from `vitest/browser`, or `@testing-library/user-event`
2. In Vitest browser mode, `/vitest` passes `vitest/browser`'s `userEvent` automatically
3. Otherwise, built-in full event sequences: pointerdown → mousedown → focus → pointerup → mouseup → click, and keydown
   → keypress → input → keyup. Never a single bare event

No peer dependency is required, so `/dom` works in Storybook, a dev page or the console without setup.

## Concepts

### Driver

The small interface every model is written against. Two implementations: DOM and Playwright.

```ts
interface Driver {
  readonly options: ResolvedOptions
  snapshot(target: Target): Promise<ElementSnapshot[]> // what a user could observe, for every match
  click(target: Target, options: { interactionType; delay? }): Promise<void>
  focus(target: Target): Promise<void>
  hover(target: Target): Promise<void>
  press(key: string, target?: Target): Promise<void> // the focused element when no target
  type(text: string, target?: Target): Promise<void>
  pointerOutside(): Promise<void>
  wait(ms: number): Promise<void> // advances fake timers when configured
  settle(): Promise<void> // lets deferred sends and next-frame effects run after an action
}
```

A `Target` is a description, resolved again on every use: the root, a part at or inside another target
(`[data-<scope>-<part>]`, optionally by text), a part among the ids another target's `aria-controls` names, a part with
the same machine id, or the first of several targets that is in the page. Both drivers resolve it the same way, and
`snapshot` runs the same serializer in jsdom and in the page through `evaluateAll`, so assertions see identical data in
every runner.

`Driver` is public, so users can extend models with their own parts.

### Model

One class per component, written once against `Driver`. Method names follow CodeceptJS, which `e2e/models` already
mostly did:

| Kind       | Convention                                                                                  | Examples                                                                     |
| ---------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Actions    | Codecept verbs: `click*`, `selectOption`, `check` / `uncheck`, `pressKey`, `type`, `focus*` | `clickTrigger()`, `clickItem(label)`, `selectOption(label)`, `check()`       |
| Grabbers   | `grab*`, return plain data right away                                                       | `grabValue()`, `grabHighlightedItem()`, `grabIsOpen()`, `grabIsChecked()`    |
| Assertions | `see*` with a `dontSee*` counterpart; retry until `timeout`                                 | `seeContent()` / `dontSeeContent()`, `seeIsChecked()` / `dontSeeIsChecked()` |

- Every model has `pressKey(key, times?)`, `type(text)`, `paste(text)`, `setComposition(text)`,
  `commitComposition(text)`, `clickOutside()` and `resetForm()` from the base class
- `click*` names a pointer action on a part. `selectOption`, `check` and `uncheck` name the outcome and take whichever
  input path `interactionType` says; `check` and `uncheck` only act when the state differs, like Codecept's
  `checkOption`
- Assertions name the part and state: `seeTriggerIsFocused()`, `seeItemIsSelected(label)`

Prefer assertions over grab-then-`expect`: a grab reads once, so it is flaky while an animation runs.

#### Naming and parameters

Before you add a method:

1. **Look for one that already does it.** Parts often take an argument: `fillChannelInput("hex", value)` covers the hex
   input, so a spec needs no locator for it.
2. **Name it verb + part**, where the part is what the verb acts on: `clickInput`, `focusInput`, `fillInput`. Read it
   aloud after `I`: no prepositions, and no word twice.
3. **Take the verb from the table below.** If it has none, use the one Testing Library's user-event or Playwright uses
   (`type`, `paste`, `hover`), not a new one.
4. **One action per method.** Focusing and typing are two steps, so a test says both: `I.focusInput()`, then
   `I.type(text)` or `I.paste(text)`. No `typeInInput`, no `focusAndPaste`. The exception is a method named for its
   outcome, not its steps: `selectOption(label)`, `addItem(value)`, `enterDate(value)`.
5. **Put it on the base `Model` if it acts on whatever has focus** (`pressKey`, `type`, `paste`), and on the component's
   model if it finds a part. A step several specs repeat belongs in a model, not in a helper in each spec.

CodeceptJS's helper vocabulary, applied to one component's parts instead of page locators:

| CodeceptJS                                                  | Model method                                                                           |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `click(locator)`, `doubleClick`, `rightClick`, `forceClick` | `click<Part>(label?)`, `doubleClick<Part>`, `rightClick<Part>`, `{ force: true }`      |
| `moveCursorTo(locator)`                                     | `hover<Part>(label?)`                                                                  |
| `focus(locator)`, `blur(locator)`                           | `focus<Part>()`, `blur<Part>()`                                                        |
| `fillField(field, value)`, `appendField`, `clearField`      | `fill<Field>(value)` (replaces), `type(text)` (at the caret), `clear<Field>()`         |
| `selectOption(select, option)`                              | `selectOption(label)`, any list: select, combobox, menu, listbox                       |
| `checkOption`, `uncheckOption`                              | `check(label?)`, `uncheck(label?)`: only act when the state differs                    |
| `pressKey(key)`, `pressKeyDown`, `pressKeyUp`, `type(text)` | `pressKey(key, times?)`, `type(text)` on the base class                                |
| No helper; user-event has `paste(text)`                     | `paste(text)` on the base class: pastes into the focused element                       |
| No helper; Playwright has `mouse.down()`, `mouse.move()`    | `pressPointerAt(...)`, `movePointerTo(...)`, then `releasePointer()` on the base class |
| `dragAndDrop(from, to)`, `dragSlider(locator, offset)`      | `drag<Part>To(target)`, `drag<Part>({ x, y })`                                         |
| `attachFile(locator, path)`                                 | `attachFile(path)` on models with a file input                                         |
| `grabTextFrom`, `grabValueFrom`, `grabAttributeFrom`        | `grab<Thing>()`: `grabValue()`, `grabValueText()`, `grabIsOpen()`                      |
| `grabNumberOfVisibleElements(locator)`                      | `grabNumberOf<Parts>()`: `grabNumberOfItems()`                                         |
| `see(text)`, `dontSee`, `seeElement`, `dontSeeElement`      | `see<Part>()`, `dontSee<Part>()`: visible or not                                       |
| `seeInField(field, value)`, `dontSeeInField`                | `see<Field>Value(value)`: `seeInputValue("5")`, `seeValue(["NG"])`                     |
| `seeCheckboxIsChecked`, `dontSeeCheckboxIsChecked`          | `see<Part>Is<State>()`, `dontSee<Part>Is<State>()`: `seeTriggerIsFocused()`            |
| `seeNumberOfVisibleElements(locator, n)`                    | `seeNumberOf<Parts>(n)`: `seeNumberOfItems(3)`                                         |
| `seeAttributesOnElements`, `seeCssPropertiesOnElements`     | Name the meaning instead: `seeItemIsHighlighted(label)`, not `seeDataAttr(...)`        |

Parameters:

- **The part's label first, options last.** `clickItem("Nigeria", { exact: true })`. Labels are `TextMatch`, so every
  method that takes one also takes `{ exact }`
- **No more than two positional parameters**; anything else goes in an options object
- **No two numbers in a row.** `seeThumbValue(1, 60)` doesn't say which is which;
  `seeThumbValue({ index: 1, value: 60 })` does
- **No boolean parameters.** `seeTriggerIsExpanded(id, false)` becomes `dontSeeContent(label)`; a flag that changes what
  a method does becomes two methods
- **No test ids or selectors.** Parts are found by anatomy attributes and labels, so models work on any app
- **Units in the name or the option.** `{ offset: { x: 20 } }`, `holdFor({ ms: 500 })`

What stays out of the package: anything about our example pages. In `e2e/`, the `controls` fixture drives the controls
panel, the `ui` fixture holds page-level helpers (text on the page, buttons outside the component, console checks), and
`page.goto(url)` stays in the spec. A one-off page helper is a function in the spec file; a subclass is the last resort.

Every `ui` helper runs as a boxed `test.step`, so the report names the helper (`ui.see("Saved")`) and a failure points
at the test line. Prefer waiting on a condition over `ui.wait(ms)`:

- `ui.waitForAnimations(locator?)`: waits for `getAnimations({ subtree: true })` to finish
- `ui.installClock()` before `page.goto`, then `ui.advanceTime(ms)`: hover intent, toast durations, long press
- `ui.reduceMotion()`: for code that reads `prefers-reduced-motion`. The example CSS doesn't, so it isn't set globally

Rules every model follows:

- **Scoped to a root.** The constructor takes one options object: `{ page }` finds the one instance, `{ locator }` (or
  `{ element }` in the DOM) is the root, and `label` / `text` / `testId` pick among several. `name` labels step logs
- **Written once.** A model extends `Model` and talks only to `Driver`. Each runner binds it in one line,
  `playwrightModel(Base)` / `domModel(Base)`, which adds the options constructor; there are no per-runner subclasses
- **Portal-safe.** Content is found through `aria-controls` and ids, never through DOM nesting. Shadow roots are
  supported through the root's `getRootNode()`
- **Settles before asserting.** Assertions wait until open/close presence animations end, so users don't add sleeps
- **DOM only.** A model never reads machine context. Whatever it checks, a user could check too: `data-state`, `aria-*`,
  focus, visibility

### Step log and debugging

Every action and assertion records a step:

```
Select(Country) › clickTrigger()
Select(Country) › clickItem("Nigeria") [keyboard]
Select(Country) › seeValue(["NG"]) ✗ after 1000ms
```

- A failure's error includes the steps so far and a snapshot of the model's parts
- `model.debug()` prints that snapshot on demand: each part with its `data-state`, `aria-*` attributes, visibility, and
  which part has focus
- In Storybook, steps are reported to the interactions panel
- Agents get the same text, so a failure explains itself without opening a browser

### Extending a model

Users add their own parts by subclassing:

```ts
class CountrySelect extends SelectModel {
  get search() {
    return this.find({ from: this.content, name: "search", css: "input[type=search]" })
  }

  searchFor(text: string) {
    return this.act({ name: "searchFor", args: [text], run: () => this.driver.type(text, this.search) })
  }
}
```

Helpers that take more than two values take one object (`find({ from, name, css })`, `act({ name, args, run })`,
`new SelectModel({ page, label, interactionType })`). Public actions keep Codecept's short positional form where it
reads well: `pressKey("ArrowDown", 2)`, `selectOption("Nigeria")`.

Our example-page methods (`goto()`, `controls`, test-id lookups) use the same mechanism in `e2e/`.

### Patterns

Accessibility rules written once per APG pattern (`dialog`, `menu`, `listbox`, `combobox`, `tabs`, `disclosure`), one
assertion per rule. Each rule says which props and states it applies to: modal focus containment only applies while a
modal dialog is open.

```ts
await expectConformance(select, patterns.listbox)
// ✗ listbox: item "Nigeria" is selected but has no aria-selected. Check that getItemProps is spread last.
```

Users run these to catch markup that overrides Zag's props. We run them for every machine that implements the pattern.

### Explore (experimental)

Generated sequences over a model's actions, for users and for us.

```ts
import { explore, random, edgeCoverage } from "@zag-js/testing"

await explore(select, {
  actions: {
    open: { run: (m) => m.clickTrigger(), when: (m) => m.grabIsOpen().then((o) => !o) },
    pick: { run: (m) => m.clickItem("Nigeria"), when: (m) => m.grabIsOpen() },
    escape: { run: (m) => m.pressKey("Escape"), expect: (m) => m.dontSeeContent() },
  },
  interactionTypes: ["mouse", "keyboard"],
  invariants: [patterns.listbox],
  gen: random(edgeCoverage(100)),
  seed,
})
```

- `when` is a precondition, so walks skip actions that can't happen
- `expect` is the expected outcome of one action. Invariants alone pass a trigger that never opens; `expect` catches it
- `interactionTypes` runs each action through every listed input path
- Failures shrink to the fewest steps and print as model calls you can paste into a test
- Coverage counts observable steps: `(observation, action, observation)` triples. It says which behaviors were seen, not
  which transitions ran
- Traces record the actions, their arguments, interaction types and any clock advances. They replay in either runner as
  the same steps with the same expectations. They do not promise the same timing: neither runner controls native focus
  order or browser microtask order

### Machine harness

`@zag-js/testing/machine` is public. It's for testing a machine without a framework: our own unit tests, people building
custom adapters, and anyone testing a raw machine.

Two layers. `startMachine({ machine, connect, props })` starts it with nothing rendered and returns `api()`, `send`,
`act`, `setProps` and `stop` (run on its own when the test ends). Machine packages use this:

```ts
const { api, act, send } = startMachine({ machine, connect, props: { collection } })

await send({ type: "TRIGGER.CLICK" })
await act(() => api().selectValue("GH"))
expect(api().value).toEqual(["GH"])
```

`mountMachine` adds `render` and element bindings on top, for users testing a machine through its DOM without a
framework:

```ts
const { input, form, act } = mountMachine({
  machine,
  connect,
  props: { id: "s", name: "choice", checked: false, onCheckedChange },
  render(bind) {
    const form = document.createElement("form")
    const input = form.appendChild(document.createElement("input"))
    bind(input, (api) => api.getHiddenInputProps())
    return { root: form, form, input }
  },
})

await act(() => input.click())
expect(new FormData(form).getAll("choice")).toEqual([])
```

It mounts real elements with `spreadProps`, rebinds on every update, flushes deferred sends in `act`, and tears down in
`onTestFinished`. Any model can run on top of it: `new SwitchModel(form)`.

## Pilot results

Built in `packages/testing`: both drivers, `configure`, the step log, `startMachine` and `mountMachine`, and switch,
dialog and select models.

- **Where tests live.** Machine packages keep pure machine tests: no DOM, no models. DOM behavior is covered in `e2e/`
  through the models, against every framework's example. `packages/testing` tests only itself (failure format, root
  filters, text matching, option precedence, shims) on static markup, in Vitest browser mode and in jsdom with
  `installDomShims()`
- **Machine tests** look like `packages/machines/select/tests/select.machine.test.ts`: events in, state and callbacks
  out, nothing rendered. jsdom is still needed because machine actions look up elements through `scope`
- **e2e is a workspace package** (`@zag-js/e2e`) with its own dependencies, `@zag-js/testing` among them
- **Playwright**: `e2e/models/dialog.model.ts`, `select.model.ts` and `switch.model.ts` extend the package models and
  keep only page-specific helpers (`goto()`, `controls`, pointer drags, autofill). The dialog and select specs pass with
  the package's method names (`seeContent`, `seeItemIsSelected`); `select.e2e.ts` adds mouse and keyboard model paths
- **Failures** print the same steps and parts in every runner
- **Bugs found** in the vanilla select demo on the first run: dropping the hidden select's empty option shifted every
  value onto the wrong `<option>` (picking Nigeria submitted `GB`), and the value text never got its part props. Both
  fixed in `examples/vanilla-ts/src/select.ts`

### Reading the DOM

All reads go through one self-contained function, `runInPage` (`src/in-page.ts`): Playwright sends its source to the
page, and the DOM driver calls it directly, so both drivers see the same thing.

- **Text** (`TextMatch = string | RegExp`). Whitespace collapsed, `script`/`style` skipped, open shadow roots and slots
  read. A string matches exactly first, then an item whose text part matches exactly, then a case-insensitive substring;
  `{ exact: true }` stops before the substring. More than one match throws `AmbiguousMatchError` at once, listing the
  matches, instead of acting on the first
- **Labels** are accessible names (accname 1.2): `aria-labelledby` (hidden references included) before `aria-label`,
  native labels with embedded control values, `alt`, `legend`, `caption`, name from content for roles that allow it,
  then `title`. `with({ label })` matches elements that have an explicit label
- **State.** `visible` is Playwright's rule: rendered, not `visibility: hidden`, non-empty box. `checked` reads
  `aria-checked` and `mixed`; `disabled` reads `aria-disabled` on ancestors and disabled fieldsets; `focusWithin`
  crosses shadow roots. Snapshots carry `role` and `name`
- **Actions** get the model's timeout in Playwright too, and `force: true` clicks a disabled part on purpose
  (CodeceptJS's `forceClick`)

### Simulated DOMs

Browser mode is the recommended setup. For jsdom and happy-dom, `/dom` exports `installDomShims()`, which fills in what
they lack and returns a function that removes it:

- **Layout.** With no layout, every element has no client rects, so `getTabbables` skips them all and a select can't
  move focus to its list. The shim reports one rect for elements that aren't hidden or inside something hidden. Only
  installed when the DOM has no layout
- **Missing APIs.** `ResizeObserver`, `IntersectionObserver` (no-op observers), `Element.scrollTo` and `scrollIntoView`
- **Next-frame effects.** Outside-press listeners attach a frame after opening, so the DOM driver's `settle()` waits a
  frame after each action

In browser mode, a component without its CSS can have no size (an empty switch control), and real input refuses to click
it: mount components with their styles. Real input gets the model's `timeout`, so a part it can't act on fails fast
instead of after Playwright's default.

Not built yet: Storybook step reporting, patterns, `explore`.

## Not in the package

These need machine internals that users' apps don't expose, so they stay in our own tooling:

- An `inspect` hook on `VanillaMachine` reporting each transition
- Transition coverage, using stable transition ids (source state, event, guard: `open/CLOSE[isOpenControlled]`) and an
  explicit list of expected transition pairs
- Mutation runs against machine definitions
- Seeded scheduling and fault injection, with traces that replay only in the runner that recorded them

## Migration of `e2e/models`

- Each page object moves into the package as a model written against `Driver`
- Specs use the package model directly: `new AccordionModel(page)` finds the one accordion on the page, and
  `page.goto(url)` stays in the spec. The example's controls panel comes from the `controls` fixture in `e2e/_test.ts`,
  and our axe exceptions from one `configure({ accessibility })` call there
- Behavior a user could need moves into the model (accordion `findInPage`, `force` clicks, `checkAccessibility`);
  one-off page helpers stay inline in the spec. A subclass is the last resort (select's pointer-drag helpers, for now)
- E2E specs keep their names and steps; only the import changes
- Machine packages don't use the models: their tests stay pure machine tests, and DOM behavior goes to `e2e/`

## Rollout

1. **Pilot.** Package skeleton, both drivers, `configure`, the step log, `mountMachine`, and three models: switch,
   dialog, select. The dialog and select e2e models extend the package models
2. Move the remaining `e2e/models` into the package, one component at a time. Each model ships with a testing section on
   its component's docs page
3. Patterns for dialog, menu, listbox, combobox and tabs
4. `explore`, released as experimental

The docs mark model APIs as able to change in minor releases until the pilot set has been used in a release. Fixed
versioning rules out a separate 0.x line for the package, so the docs carry that label instead.

## Decisions

| Question             | Decision                                                                              | Why                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name                 | `@zag-js/testing`                                                                     | Reads as tools for testing, like `@angular/cdk/testing`. `test` reads like a runner or a fixture                                                              |
| Assertion style      | Actions + queries + retrying `see*` / `dontSee*`                                      | Queries let users assert their way; retrying assertions avoid animation flakiness; `see*` is already ours                                                     |
| Vitest matchers      | None                                                                                  | Models already assert; a second style doubles the surface                                                                                                     |
| Default input `/dom` | Built-in full event sequences; adapters when given; real input in Vitest browser mode | No setup needed in Storybook or the console; never single bare events                                                                                         |
| Interaction type     | `mouse` / `keyboard` / `touch`, global, per model, per call                           | Keyboard and pointer paths are where components diverge                                                                                                       |
| Script-tag build     | No                                                                                    | ESM `/dom` loads with `import()`; add one if someone asks                                                                                                     |
| Scope of models      | Each model ships as its page object moves; documented per component                   | Every shipped model is public; nothing ships undocumented                                                                                                     |
| Default timeout      | 1000ms in the DOM driver; Playwright's own `expect` timeout in the Playwright driver  | Covers short presence animations; Playwright users keep the timeout they already configured                                                                   |
| `/machine`           | Public                                                                                | Custom adapters and people testing raw machines need the same harness we use; `mountMachine` wraps `VanillaMachine` so its options are the API, not the class |
