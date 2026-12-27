// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest"
import { isSelectAllKey } from "../src"

const keydown = (init: KeyboardEventInit) => new KeyboardEvent("keydown", init)

const stubPlatform = (platform: string) => vi.stubGlobal("navigator", { platform, userAgent: "", vendor: "" })

describe("isSelectAllKey", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("is ctrl + a on windows and linux", () => {
    stubPlatform("Win32")
    expect(isSelectAllKey(keydown({ key: "a", ctrlKey: true }))).toBe(true)
    expect(isSelectAllKey(keydown({ key: "a", metaKey: true }))).toBe(false)
  })

  it("is cmd + a on macOS", () => {
    stubPlatform("MacIntel")
    expect(isSelectAllKey(keydown({ key: "a", metaKey: true }))).toBe(true)
    expect(isSelectAllKey(keydown({ key: "a", ctrlKey: true }))).toBe(false)
  })

  it("works with caps lock on", () => {
    stubPlatform("Win32")
    expect(isSelectAllKey(keydown({ key: "A", ctrlKey: true }))).toBe(true)
  })

  it("ignores a plain a and other shortcuts", () => {
    stubPlatform("Win32")
    expect(isSelectAllKey(keydown({ key: "a" }))).toBe(false)
    expect(isSelectAllKey(keydown({ key: "A", ctrlKey: true, shiftKey: true }))).toBe(false)
    expect(isSelectAllKey(keydown({ key: "a", ctrlKey: true, altKey: true }))).toBe(false)
  })
})
