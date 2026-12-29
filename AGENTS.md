# AGENTS.md

## Agent instructions

### Overview

Zag.js is a pnpm monorepo (~96 workspace packages) with no external service dependencies (no databases, Docker, APIs).
All development is purely frontend/library work.

### Key commands

See `CLAUDE.md` and `design-notes/commands.md` for the full reference. Summary:

| Task                    | Command                         |
| ----------------------- | ------------------------------- |
| Install deps            | `pnpm install`                  |
| Build all packages      | `pnpm build`                    |
| Lint                    | `pnpm lint`                     |
| Unit tests (JS/core)    | `pnpm test-js --run`            |
| Unit tests (React)      | `pnpm test-react --run`         |
| Unit tests (all)        | `pnpm test`                     |
| Start React dev server  | `pnpm start-react` (port 3000)  |
| Start Preact dev server | `pnpm start-preact` (port 5173) |
| E2E tests (React)       | `pnpm e2e-react`                |
| E2E tests (Preact)      | `pnpm e2e-preact`               |
| Typecheck               | `pnpm typecheck`                |

### Non-obvious caveats

- **Part selectors**: Parts carry a `data-<scope>-<part>` attribute, like `data-menu-trigger` or
  `data-color-picker-content`, whose value is the machine id. There is no `data-part` or `data-scope`. In e2e, use
  `part(scope, name)` from `e2e/_utils.ts`.
- **Docs demo disabled cursor**: Disabled and unavailable states use `cursor: default`, never `not-allowed`.
- **Docs demo focus rings**: In `website/styles/machines/*.module.css`, a bordered control (outline button, input,
  trigger on `--colors-bg-control`) draws its ring on the border:
  `outline: 2px solid var(--colors-accent); outline-offset: -1px`. Solid or filled controls, swatches, thumbs and small
  controls like checkboxes and switches keep `outline-offset: 2px`. Give every focusable demo element a `:focus-visible`
  style, so none shows the browser's default outline.
- **Always record before and after**: When fixing a bug or adding a user-visible feature, record the same interaction
  twice: once before the change, once after. Drive the real UI (keyboard/mouse), not a static screenshot. Save H.264
  `.mp4` files (not `.webm`) under `e2e/evidence/<issue-or-feature>/` as `before-*.mp4` and `after-*.mp4`. Playwright
  `recordVideo` outputs WebM; convert with `ffmpeg -c:v libx264 -pix_fmt yuv420p -movflags +faststart`. Do not commit
  recordings unless asked. If recording is unavailable, say so explicitly.
- **Always browser-test new examples**: When you add or modify an example under `examples/next-ts/app/**`, drive a real
  browser (Playwright MCP, Chrome DevTools MCP, or equivalent) and step through the example before reporting it as done.
  Visually verify the layout, typing flow, and any locale/timezone-specific output. E2E tests are a strong complement
  but not a substitute — they cover behavior, not rendering. If browser tooling is unavailable in the current session,
  say so explicitly rather than implying visual verification.
- **Cancel deferred work on state exit**: If a machine action defers focus or state changes with `raf`/timers, store an
  `AnimationFrame` in `refs` and cancel it in the state's `exit` and the machine's top-level `exit`. Don't guard the
  callback with `state.hasTag(...)`. See "Cancel Deferred Work When the State Exits or the Machine Stops" in
  `design-notes/state-machine-guide.md`.
- **Assume frames are held**: A frame can run hundreds of milliseconds late while the user keeps typing, focusing and
  dragging. For every `raf`/`AnimationFrame` you add or change, check that a late run can't undo a newer action, and add
  a "late frames" e2e test with `delayFrames` from `e2e/_utils.ts`. See `design-notes/deferred-work.md`.
- **Name model methods from the guide**: Before adding or renaming a method on a `@zag-js/testing` model, read "Naming
  and parameters" in `design-notes/testing.md`. Look for an existing method first, name it verb + part (`clickInput`),
  and keep it to one action.
- **Regenerate the machine logic JSON**: The docs draw each component's state diagram from
  `website/public/machines/<machine>.json`, generated from the real machine config. After you add, rename or change any
  state, transition, event, guard or initial state in `packages/machines/*`, run `pnpm machine-logic` from `website/`
  and commit the updated JSON with your change. Don't edit those files by hand.
- **Build before dev server**: `pnpm build` must complete before running any example dev servers or E2E tests, since
  workspace packages use `workspace:*` references and need compiled `dist/` output.
- **Build is slow**: The full `pnpm build` takes ~2 minutes across all packages. It only needs to run once unless
  package source changes.
- **Node version**: `.nvmrc` specifies Node 24, but Node 22 (pre-installed) works fine. The engine constraint is
  `>=18.0.0`.
- **pnpm version**: `packageManager` field specifies `pnpm@12.10.1`. Corepack or the pre-installed pnpm handles this.
- **Husky hooks**: Pre-commit runs `lint-staged` (oxfmt on changed files). Commit-msg runs `commitlint` enforcing
  conventional commits. Both are non-blocking for development.
- **E2E tests**: Playwright auto-starts the appropriate dev server. Set `FRAMEWORK` env var to target a specific
  framework (default: `react`). Playwright browsers must be installed first via `pnpm exec playwright install`.
- **No secrets required**: No environment variables, API keys, or external services are needed for development.
