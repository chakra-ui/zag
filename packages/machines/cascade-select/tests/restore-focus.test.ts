// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { beforeEach, expect, test, vi } from "vitest"
import * as cascadeSelect from "../src"

const collection = cascadeSelect.collection({
  rootNode: { value: "root", label: "World", children: [{ value: "kenya", label: "Kenya" }] },
})

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  return () => vi.useRealTimers()
})

function setup() {
  return mountMachine({
    machine: cascadeSelect.machine,
    connect: cascadeSelect.connect,
    props: { id: "location", collection },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      const next = root.appendChild(document.createElement("input"))
      return { root, trigger, content, next }
    },
  })
}

async function openAndClose(mounted: ReturnType<typeof setup>) {
  await mounted.send({ type: "OPEN" })
  vi.advanceTimersToNextFrame()
  mounted.content.focus()
  await mounted.send({ type: "TRIGGER.CLICK" })
}

test("closing focuses the trigger", async () => {
  const mounted = setup()
  await openAndClose(mounted)

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(mounted.trigger)
})

test("closing keeps focus the user moved to another field before the frame", async () => {
  const mounted = setup()
  await openAndClose(mounted)
  mounted.next.focus()

  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(mounted.next)
})
