// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as clipboard from "../src"

const normalizeProps = createNormalizer((props) => props) as any

function setup() {
  const onStatusChange = vi.fn()
  const service = new VanillaMachine(clipboard.machine, { id: "clipboard", timeout: 3000, onStatusChange })
  service.start()
  return { api: () => clipboard.connect(service.service, normalizeProps), onStatusChange }
}

describe("@zag-js/clipboard copy again", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => {} } })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test.each(["the trigger", "the input"])("copying again from %s starts the timeout over", async (from) => {
    const { api, onStatusChange } = setup()
    const copy = () => (from === "the trigger" ? api().copy() : api().getInputProps().onCopy())

    copy()
    await vi.advanceTimersByTimeAsync(2500)
    expect(api().copied).toBe(true)

    copy()
    await vi.advanceTimersByTimeAsync(2500)
    expect(api().copied).toBe(true)
    expect(onStatusChange).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().copied).toBe(false)
  })
})
