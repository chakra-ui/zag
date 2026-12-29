# Zag.js AI Agent Instructions

## Documentation

For detailed information on specific topics, see:

- `@design-notes/commands.md` - All available commands and workflows
- `@design-notes/architecture.md` - Code organization and structure
- `@design-notes/guidelines.md` - Development guidelines, best practices and demo styling rules
- `@design-notes/common-tasks.md` - Step-by-step guides for common tasks
- `@design-notes/troubleshooting.md` - Debugging and problem-solving
- `@design-notes/state-machine-guide.md` - State machine patterns and implementation
- `@design-notes/framework-integration-guide.md` - Framework adapter development
- `@design-notes/playwright-testing-guide.md` - E2E testing with Playwright
- `@design-notes/testing.md` - `@zag-js/testing` models, drivers and how to name model methods
- `@design-notes/documentation-structure-guide.md` - Documentation standards
- `@design-notes/changelog-guide.md` - Changelog and changeset writing
- `@design-notes/popup-ownership.md` - Dismissable layers and proposed popup ownership
- `@design-notes/close-watcher.md` - Android Back through CloseWatcher, and when `dismissable` can refuse it
- `@design-notes/focus-recovery.md` - Keeping focus in a popup when its focused element disappears
- `@design-notes/deferred-work.md` - Rules for focus, writes and listeners deferred to a later frame
- `@design-notes/machines-vs-utilities.md` - When behavior is a machine, a DOM utility, or pure math
- `@design-notes/codemod.md` - Codemod structure and how to add migrations
- `@design-notes/agent-bridge.md` - Agent bridge, machine registry change hook, and WebMCP

## Project Overview

**Zag.js** is a framework-agnostic UI component library that implements common component patterns using state machines.
The library focuses on accessibility (following WAI-ARIA practices) and provides adapters for React, Solid, Svelte, Vue,
and Preact.

**Key Features:**

- Framework-agnostic state machines for UI components
- Built-in accessibility (ARIA roles, keyboard interactions, focus management)
- Headless API (no styling, full control over appearance)
- Comprehensive E2E testing with Playwright
- TypeScript-first development

## Development Environment

### Package Manager

- **pnpm** is the required package manager (version 12+)
- Use `pnpm` for all dependency management
- Avoid npm/yarn commands

### Node Version

- Node.js 18.0.0+ required
- Engine specified in root package.json

## Quick Reference

### Most Common Commands

```bash
pnpm build              # Build all packages
pnpm start-react        # Start React example
pnpm test               # Run all tests
pnpm e2e-react          # E2E tests for React
pnpm lint               # Lint all packages (oxlint)
pnpm typecheck          # TypeScript type checking
```

See `design-notes/commands.md` for the complete list.

## Core Principles

1. **Accessibility First**: All machines follow WAI-ARIA practices
2. **Framework Agnostic**: Core logic never depends on framework specifics
3. **TypeScript First**: Everything is typed
4. **E2E Testing**: All components have comprehensive Playwright tests
5. **Simple Machines**: Avoid complex nested states, spawn, etc.

## Contributing

1. Follow conventional commit format
2. Ensure all tests pass
3. Update documentation for API changes
4. Test accessibility thoroughly
5. Keep PRs focused on single features/components
6. Record before and after `.mp4` videos for bug fixes and user-visible features (see `AGENTS.md`)

Remember: Zag.js prioritizes accessibility, simplicity, and framework-agnostic design. Always consider how changes
affect all supported frameworks and ensure robust accessibility support.
