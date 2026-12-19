// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { beforeEach, expect, test, vi } from "vitest"
import * as select from "../src"

const collection = select.collection({ items: ["apple", "banana"] })

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  return () => vi.useRealTimers()
})

function setup() {
  return mountMachine({
    machine: select.machine,
    connect: select.connect,
    props: { id: "fruit", collection },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      content.scrollTo = () => {}
      bind(content, (api) => api.getContentProps())
      const next = root.appendChild(document.createElement("input"))
      return { root, trigger, content, next }
    },
  })
}

async function openAndPick(mounted: ReturnType<typeof setup>) {
  await mounted.send({ type: "TRIGGER.CLICK" })
  vi.advanceTimersToNextFrame()
  await mounted.send({ type: "ITEM.CLICK", value: "apple" })
}

test("a choice focuses the trigger", async () => {
  const mounted = setup()
  await openAndPick(mounted)

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(mounted.trigger)
})

test("a choice keeps focus the user moved to another field before the frame", async () => {
  const mounted = setup()
  await openAndPick(mounted)
  mounted.next.focus()

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(mounted.next)
})
