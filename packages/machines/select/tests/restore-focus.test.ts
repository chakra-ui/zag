// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as select from "../src"

const collection = select.collection({ items: ["apple", "banana"] })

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
  trigger.id = "select:fruit:trigger"
  const content = document.createElement("div")
  content.id = "select:fruit:content"
  content.tabIndex = 0
  content.scrollTo = () => {}
  const next = document.createElement("input")
  document.body.append(trigger, content, next)
  return { trigger, content, next }
}

async function openAndPick() {
  service = new VanillaMachine(select.machine, { id: "fruit", collection })
  service.start()
  service.send({ type: "TRIGGER.CLICK" })
  await Promise.resolve()
  vi.advanceTimersToNextFrame()
  service.send({ type: "ITEM.CLICK", value: "apple" })
  await Promise.resolve()
}

describe("select / focus after a choice", () => {
  test("focuses the trigger", async () => {
    const { trigger, content } = render()
    await openAndPick()
    expect(document.activeElement).toBe(content)

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("focuses the trigger when the content went away", async () => {
    const { trigger, content } = render()
    await openAndPick()
    content.remove()
    expect(document.activeElement).toBe(document.body)

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })

  test("keeps focus the user moved to another field before the frame", async () => {
    const { next } = render()
    await openAndPick()
    next.focus()

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(next)
  })
})
