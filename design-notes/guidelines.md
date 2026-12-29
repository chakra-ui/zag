# Development Guidelines

## State Machine Patterns

1. **Simple Machines**: Avoid complex nested states, spawn, etc.
2. **Accessibility First**: All machines follow WAI-ARIA practices
3. **Framework Agnostic**: Core logic never depends on framework specifics
4. **Event-Driven**: Use events for state transitions, not direct mutations

## Code Style

1. **TypeScript First**: Everything is typed
2. **Functional Programming**: Prefer pure functions and immutability
3. **Consistent Naming**: Use camelCase for properties, PascalCase for types
4. **Small Functions**: Break down complex logic into smaller, testable functions

## Finding Elements

Ids are for ARIA only: `aria-controls`, `aria-labelledby`, `aria-activedescendant`, a label's `for`. Never use one to
find an element, or compare `el.id` to recognize one. Merging two machines' props onto one element, like a tree row that
is also a drop target, keeps only the last `id`, and the other machine's lookups then return `null` without an error.
Part attributes don't clash.

```ts
// Don't
export const getItemEl = (ctx: Scope, value: string) => ctx.getById(getItemId(ctx, value))

// Do
export const getItemEl = (ctx: Scope, value: string) =>
  ctx.query(`${ctx.selector(parts.item)}[data-value="${escapeSelectorValue(value)}"]`)
```

1. **One element per part**: `ctx.query(ctx.selector(parts.content))`.
2. **Many per part**: add the attribute that tells them apart, usually `data-value` or `data-index`. If the part doesn't
   render one, add it in `connect`.
3. **Escape values** from users with `escapeSelectorValue`.
4. **In tests**, give stand-in elements the part attribute (`data-tabs-content="<id>"`), not an `id`.

`getById` is right only when the id itself is the input:

- an id read from an ARIA attribute, or checking that one points at something (`field`'s `hasLabel`)
- an id the user or another machine passes in (`toc` headings, `menubar`'s root, `field`'s control)

## Demo and Docs Styling

Applies to `website/styles/machines/*.module.css` and the `css` blocks in docs pages and snippets.

1. **Native CSS nesting**: `[data-tabs-trigger] { &[data-selected] { … } }`, never flat compound selectors. Media
   queries, including `prefers-reduced-motion`, go inside the rule they change.
2. **Part selectors**: style `[data-<scope>-<part>]`, never `data-part` / `data-scope`.
3. **Default cursor**: no `cursor: pointer`. Only links get a pointer, from the browser. Give non-button items (list and
   menu items, tree rows, labels) `cursor: default` so text doesn't show the text cursor.
4. **Snappy motion**: use `--demo-duration-fast` (hover and press), `--demo-duration-popup` (open and close) and
   `--demo-duration-move` (indicators, glides, resizes). Don't animate focus rings or selected states.
5. **Neutral states**: pressed and selected use `--demo-bg-selected`, hover uses `--demo-bg-control`. Keep the accent
   for focus rings and links.
6. **Tokens only**: colors, sizes, radii and shadows come from `website/styles/demo-theme.css`.

## Testing Strategy

1. **E2E First**: All components have Playwright E2E tests
2. **Framework Coverage**: Test same behavior across all supported frameworks
3. **Accessibility Testing**: Verify ARIA attributes and keyboard interactions
4. **Cross-Browser**: Ensure consistent behavior across browsers

## Quality Assurance

### Pre-Commit Hooks

- oxlint for code quality
- oxfmt for formatting
- TypeScript type checking
- Commit message linting (conventional commits)

### Pull Requests

- Title the PR as a conventional commit: `fix: <description>` or `feat: <description>`
- Add a changeset in `.changeset/` for every change to a published package. See `commands.md` for the format and
  `changelog-guide.md` for the wording

### CI/CD Pipeline

- Build verification across all packages
- Test execution (unit + E2E)
- Type checking
- Linting and formatting
- Package publishing automation
