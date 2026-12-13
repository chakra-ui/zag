import { vi } from "vitest"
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

// user-event in jsdom and happy-dom when it's installed, else the DOM driver's own events
let userEventInput: Promise<InputAdapter | undefined> | undefined
const loadUserEvent = () =>
  (userEventInput ??= import("@testing-library/user-event")
    .then(({ default: userEvent }): InputAdapter => {
      const user = userEvent.setup({
        pointerEventsCheck: 0,
        advanceTimers: async (ms) => {
          if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(ms)
        },
      })
      return {
        click: (el) => user.click(el),
        hover: (el) => user.hover(el),
        unhover: (el) => user.unhover(el),
        keyboard: (text) => user.keyboard(text),
        type: (el, text) => user.type(el, text),
      }
    })
    .catch(() => undefined))

setRunnerDefaults({
  advanceTimers,
  input: isBrowserMode ? vitestInput : loadUserEvent,
})
