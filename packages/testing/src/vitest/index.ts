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

setRunnerDefaults({
  // Advance fake timers when the test uses them, otherwise wait for real
  advanceTimers: (ms) => (vi.isFakeTimers() ? vi.advanceTimersByTimeAsync(ms) : new Promise((r) => setTimeout(r, ms))),
  input: isBrowserMode ? vitestInput : undefined,
})
