# Codemod

`@zag-js/codemod` upgrades user code between majors. It favors a correct partial rewrite plus a note over a clever
guess: anything it can't rewrite safely is reported with a file and line, never silently changed.

## Layout

| Where                              | Holds                                                                |
| ---------------------------------- | -------------------------------------------------------------------- |
| `src/cli.ts`, `main.ts`, `args.ts` | The CLI: parse args, plan, guard uncommitted files, write, report    |
| `src/run.ts`                       | `collectFiles` and `run`, shared by the CLI and the API              |
| `src/codemods.ts`                  | The registry. The CLI's help and transform names come from here      |
| `src/lib/`                         | Building blocks any codemod can use: `ast`, `editor`, `sfc`, `notes` |
| `src/v2/`                          | The v1 → v2 codemod                                                  |
| `src/v2/data/`                     | Rename and removal tables, one row per line of the migration guide   |
| `src/v2/script/`                   | Script passes over the AST                                           |

## How a file is transformed

1. **Script blocks.** `getScriptBlocks` finds the script in a file: the whole file for `.ts`/`.tsx`, `<script>` tags and
   Astro frontmatter for SFCs. Each block is parsed with Babel and edited through one shared `MagicString`, so offsets
   stay valid across blocks.
2. **Context.** `ScriptContext` reads the script once, before any edit: which `@zag-js/*` packages it imports, and which
   variables and properties hold which machine's `api`. Passes query it and never mutate it.
3. **Passes.** `PASSES` in `v2/script/index.ts` run in order. Each is `(ctx, edit) => void`; AST passes are visitors
   composed with `walkWith`, so visitors in one walk interleave exactly as they would in a single visitor.
4. **Templates.** SFC markup has no AST, so `template.ts` renames members by pattern, and only distinctive names.
5. **Selectors.** `selectors.ts` runs on the whole output text: CSS, JS strings, templates and Tailwind classes. It's an
   ordered list of steps, plus `MANUAL_REPORTS` for patterns that need a person.
6. **Structural notes.** Changes to markup or data shape that can't be rewritten, reported once per file.

## The editor

`Editor` wraps `MagicString` for one script block. The first edit to a range wins; a later overlapping `overwrite` or
`remove` is skipped and returns `false`. That's why pass order matters: put a pass earlier when its edits should take
priority. `insert` is never blocked.

## Confidence

Member renames depend on how sure the codemod is that a receiver is a zag `api`:

- **Resolved**: the variable came from `x.connect(...)` or is typed `x.Api`. Rename.
- **Unique** names exist only in zag (`getPrevTriggerProps`). Rename anywhere the file imports zag.
- **Generic** names (`loading`, `getItemProps`) are renamed only when the receiver is resolved, or the file imports one
  machine and the receiver is named like an api. Otherwise it's reported.

## Adding to v2

- **A renamed prop, member, part or export**: add a row to the table in `v2/data/`. No code change.
- **A prop that needs logic**: add a `PropRule` (`match`, `apply`) to `PROP_RULES`. The first matching rule handles a
  prop. Checks that span the whole props object go in `OBJECT_RULES`.
- **A selector or attribute change**: a `STATE_ATTRIBUTE_RULES` entry, or a `MANUAL_REPORTS` entry when it needs a
  person.
- **A new kind of script rewrite**: a `VisitorPass`, added to `PASSES` with `walkWith`.

Each change gets a test in `tests/v2.test.ts` with the v1 input and the expected output or note.

## Adding a codemod

Implement `Codemod` (`name`, `description`, `isSupportedFile`, `transform`) in its own folder, reusing `src/lib`, and
register it in `codemods.ts`. The CLI, `run` and help text pick it up.

## Checking a refactor

Tests cover each rule, but a refactor should also leave output byte-identical on real code. Snapshot `transformV2` over
the v1 examples from `main` (`git archive origin/main examples e2e shared`) before and after, and diff the JSON.
