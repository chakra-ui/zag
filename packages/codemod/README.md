# @zag-js/codemod

Codemods for upgrading zag.js projects.

```bash
npx @zag-js/codemod v2 src --dry-run   # see the changes as a diff
npx @zag-js/codemod v2 src             # apply them
```

Pass one or more files or folders. `node_modules`, build output, Elixir `deps` and `_build`, and dot folders are skipped.

| Option          | What it does                                                   |
| --------------- | -------------------------------------------------------------- |
| `-d, --dry-run` | Print the changes as a diff and write nothing                  |
| `--no-diff`     | With `--dry-run`, list the files instead of printing the diff  |
| `--force`       | Write even when files it would change have uncommitted changes |

It won't overwrite your work. If any file it would change has uncommitted changes, including untracked files, it stops
before writing anything and lists them, so a bad run is always one `git checkout` away. In a terminal it asks first;
elsewhere it exits with an error unless you pass `--force`. Outside a git repository it warns and writes.

## v2

Upgrades v1 code, styles and tests to v2. It handles `.js`, `.jsx`, `.ts`, `.tsx`, `.vue`, `.svelte`, `.astro`, `.html`,
stylesheets, and Elixir (`.ex`, `.exs`, `.heex`).

### What it rewrites

- **Selectors.** `[data-scope="dialog"][data-part="trigger"]` becomes `[data-dialog-trigger]`, in stylesheets, JS
  strings, templates and test locators. Tailwind `data-[scope=x]:data-[part=y]:` variants become `data-[x-y]:`.
- **Elixir part attributes.** `"data-scope" => "select", "data-part" => "root"` maps become `"data-select-root" => ""`,
  and `data-scope="x" data-part="y"` in `.heex` files and `~H` templates becomes `data-x-y`. A computed scope or part, or
  one set without the other, is reported instead.
- **Renamed parts.** `prev-trigger` becomes `previous-trigger`, and tree view's branch and item parts map to the node
  model.
- **State attributes.** Toggle `[data-state="on"]` becomes `[data-pressed]`, `data-ssr` on tab and radio indicators
  becomes `data-indicator-pending`, and steps `--percent` becomes `--steps-percent`.
- **Machine props** passed to `useMachine(x.machine, props)`, `x.machine(props)`, `new VanillaMachine(...)` or typed as
  `x.Props`. For example carousel `slideCount` becomes `count`, `composite: false` becomes `popupType: "dialog"`, and
  slider label arrays become `getAriaLabel`.
- **Popover focus props.** `autoFocus: false` becomes `initialFocusEl: false` and `restoreFocus: false` becomes
  `finalFocusEl: false`. The codemod reports cases where a spread or existing target makes the rewrite ambiguous.
- **Api members**, such as `getPrevTriggerProps()` → `getPreviousTriggerProps()` and `clearHighlightValue()` →
  `setHighlightedValue(null)`. Names that are common outside zag, like `getItemProps` or `loading`, are renamed only
  when the codemod can tell which machine's api they belong to.
- **Moved packages.** Imports and re-exports from utility packages that moved into `@zag-js/utils` or
  `@zag-js/dom-query` point at the new entrypoint, like `@zag-js/color-utils` → `@zag-js/utils/color`. An import whose
  names moved to different places is split, and renamed exports keep their local name (`inertOutside as ariaHidden`).

### What it reports

Changes that need a decision are listed with their file and line instead of being rewritten, for example:

- selectors that use `data-part` without `data-scope`, or `[data-part*=…]`
- steps, which moved to an `items` array addressed by `value`
- the new `list` part in combobox, select and listbox, and the `content` part in toast
- removed apis such as `api.setSrc`, `api.gamutOverlay` and popover's `api.portalled`
- number input values, which are now numbers
- props whose default changed, when you leave them out: accordion `collapsible`, tags input `editable` and table of
  contents `multiple`. Pass the v1 value (`collapsible: false`, `editable: true`, `multiple: true`) to keep the old
  behavior

Run your type checker and tests afterwards, and see the [migration guide](https://zagjs.com/guides/migration) for
everything else.

### Limits

- It works one file at a time. Props passed through your own wrapper, such as `new MyCarousel(el, { slideCount })` where
  `MyCarousel` is defined in another file, are not detected; the type checker points at them.
- Run it on v1 code. Code that is already on v2 gets notes it doesn't need.

## API

```ts
import { transformV2 } from "@zag-js/codemod"

const { code, changes, notes } = transformV2(source, "file.tsx")
```
