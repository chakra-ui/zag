// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as cascadeSelect from "../src"

const collection = cascadeSelect.collection({
  rootNode: {
    value: "root",
    label: "World",
    children: [{ value: "kenya", label: "Kenya" }],
  },
})

let service: VanillaMachine<any> | undefined

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function render() {
  const trigger = document.createElement("button")
  trigger.id = "cascade-select:location:trigger"
  const content = document.createElement("div")
  content.id = "cascade-select:location:content"
  content.tabIndex = 0
  const next = document.createElement("input")
  document.body.append(trigger, content, next)
  return { trigger, content, next }
}

async function openAndClose() {
  service = new VanillaMachine(cascadeSelect.machine, { id: "location", collection })
  service.start()
  service.send({ type: "OPEN" })
  await Promise.resolve()
  vi.advanceTimersToNextFrame()
  service.send({ type: "TRIGGER.CLICK" })
  await Promise.resolve()
}

describe("cascade-select / focus after closing", () => {
  test("focuses the trigger", async () => {
    const { trigger, content } = render()
    await openAndClose()
    expect(document.activeElement).toBe(content)

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("keeps focus the user moved to another field before the frame", async () => {
    const { next } = render()
    await openAndClose()
    next.focus()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(next)
  })

  test("stopping the machine cancels a pending focus", async () => {
    const { content } = render()
    await openAndClose()
    service!.stop()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(content)
  })
})
