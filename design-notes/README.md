# Design notes

Running notes on how Zag is built and why. Add a note when a decision would otherwise be re-argued.

- [machines-vs-utilities.md](machines-vs-utilities.md): when behavior is a machine, a DOM utility, or pure math
- [architecture.md](architecture.md): code organization and structure
- [state-machine-guide.md](state-machine-guide.md): state machine patterns and implementation
- [framework-integration-guide.md](framework-integration-guide.md): framework adapter development
- [popup-ownership.md](popup-ownership.md): current dismissable layers and proposed popup ownership across portals and
  shadow roots
- [close-watcher.md](close-watcher.md): Android's Back closing the topmost popup, and when `dismissable` can refuse it
- [focus-recovery.md](focus-recovery.md): keeping focus in a popup when its focused element disappears
- [deferred-work.md](deferred-work.md): rules for focus, writes and listeners deferred to a later frame
- [guidelines.md](guidelines.md): development guidelines and best practices
- [common-tasks.md](common-tasks.md): step-by-step guides for common tasks
- [commands.md](commands.md): commands and workflows
- [playwright-testing-guide.md](playwright-testing-guide.md): E2E testing with Playwright
- [testing.md](testing.md): proposed `@zag-js/testing` package: component models for Vitest and Playwright, for us and
  users
- [documentation-structure-guide.md](documentation-structure-guide.md): documentation standards
- [changelog-guide.md](changelog-guide.md): changelog and changeset writing
- [codemod.md](codemod.md): how `@zag-js/codemod` is structured and how to extend it
- [agent-bridge.md](agent-bridge.md): `@zag-js/agent`: the machine registry, reading and acting on the page, change
  tracking, WebMCP, and research on similar work
- [troubleshooting.md](troubleshooting.md): debugging and problem-solving
