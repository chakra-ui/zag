import { expect, vi } from "vitest"
import { setRunnerDefaults } from "../dom/driver"
import type { InputAdapter } from "../types"

export * from "../dom"

const isBrowserMode = typeof window !== "undefined" && !!(window as any).__vitest_browser__

// Real input through the browser provider, loaded only in browser mode
let browserInput: Promise<InputAdapter> | undefined
const loadBrowserInput = () => (browserInput ??= import("vitest/browser").then((mod: any) => mod.userEvent))

const vitestInput: InputAdapter = {
  click: async (el, options) => (await loadBrowserInput()).click(el, options),
  hover: async (el, options) => (await loadBrowserInput()).hover(el, options),
  unhover: async (el, options) => (await loadBrowserInput()).unhover(el, options),
  keyboard: async (text) => (await loadBrowserInput()).keyboard(text),
  type: async (el, text, options) => (await loadBrowserInput()).type(el, text, options),
}

// Advance fake timers when the test uses them, otherwise wait for real
const advanceTimers = (ms: number) =>
  vi.isFakeTimers() ? vi.advanceTimersByTimeAsync(ms) : new Promise((r) => setTimeout(r, ms))

type UserEvent = typeof import("@testing-library/user-event").default
type User = ReturnType<UserEvent["setup"]>

let userEventModule: Promise<UserEvent> | undefined
const loadUserEventModule = () =>
  (userEventModule ??= import("@testing-library/user-event").then(
    (mod) => mod.default,
    () => {
      throw new Error("userEventInput needs @testing-library/user-event installed")
    },
  ))

// one instance per test, so pointer state doesn't leak
let current: { test: string; user: User } | undefined
function getUser(userEvent: UserEvent): User {
  const { testPath, currentTestName } = expect.getState()
  const test = `${testPath}::${currentTestName}`
  if (current?.test !== test) {
    const user = userEvent.setup({
      pointerEventsCheck: 0,
      advanceTimers: async (ms) => {
        if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(ms)
      },
    })
    current = { test, user }
  }
  return current.user
}

/** user-event input for jsdom and happy-dom: `configure({ input: userEventInput })` */
export const userEventInput = async (): Promise<InputAdapter> => {
  const user = getUser(await loadUserEventModule())
  return {
    click: (el) => user.click(el),
    hover: (el) => user.hover(el),
    unhover: (el) => user.unhover(el),
    keyboard: (text) => user.keyboard(text),
    // focus, don't click, like Playwright
    type: async (el, text) => {
      ;(el as HTMLElement).focus()
      await user.type(el, text, { skipClick: true })
    },
  }
}

setRunnerDefaults({
  advanceTimers,
  input: isBrowserMode ? vitestInput : undefined,
})
