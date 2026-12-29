# Common Tasks

## Adding a New Component

1. Copy a small machine package, like `packages/machines/toggle`, and rename it
2. Implement the state machine in `{component}.machine.ts`
3. Add framework connections in `{component}.connect.ts`
4. Create E2E tests in `e2e/src/{component}/basic.e2e.ts`, and `e2e/src/{component}/{case}.e2e.ts` for each narrower
   group
5. Update documentation and examples
6. Run `pnpm sync-pkgs` to update dependencies

## Modifying Existing Components

1. Update the state machine definition
2. Test across all frameworks
3. Update E2E tests if behavior changes
4. Ensure accessibility compliance
5. Update TypeScript types

## Framework-Specific Changes

1. Modify the framework adapter in `packages/frameworks/{framework}/`
2. Test the specific framework thoroughly
3. Ensure no breaking changes to the API
4. Update framework-specific examples

## Adding Utilities

1. Add pure helpers as an entrypoint of `@zag-js/utils`, and DOM helpers as one of `@zag-js/dom-query`
2. Export the entrypoint in the package's `package.json` and `clean-package.config.json`
3. Add unit tests
4. Update documentation
