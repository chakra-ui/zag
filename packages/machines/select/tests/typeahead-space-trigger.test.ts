// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import * as select from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const collection = select.collection({
  items: ["Alpha", "Budget", "New file"],
})

let service: VanillaMachine<any> | undefined

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function setup() {
  service = new VanillaMachine(select.machine, { id: "files", collection })
  service.start()
  // Typeahead on the closed trigger works while it has focus
  service.send({ type: "TRIGGER.FOCUS" })
  return vi.spyOn(service, "send")
}

// A framework only re-renders when machine state changes, so each `api` is a snapshot of one render
const render = () => select.connect(service!.service, normalizeProps)

async function press(api: select.Api, key: string) {
  const el = document.createElement("div")
  document.body.append(el)
  el.addEventListener("keydown", (event) => api.getTriggerProps().onKeyDown?.(event as any))
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
  el.remove()
  await Promise.resolve()
}

const lastEventType = (send: ReturnType<typeof setup>) => send.mock.calls.at(-1)?.[0].type

describe("@zag-js/select trigger typeahead and Space", () => {
  test("Space selects once the search has ended", async () => {
    const send = setup()

    await press(render(), "n")
    // The highlight change re-rendered while the search was running
    const api = render()
    vi.advanceTimersByTime(1000)

    await press(api, " ")
    expect(lastEventType(send)).toBe("TRIGGER.ENTER")
  })

  test("Space typed during a search continues the search", async () => {
    const send = setup()

    const api = render()
    for (const key of ["n", "e", "w", " "]) {
      await press(api, key)
    }

    expect(lastEventType(send)).toBe("TRIGGER.TYPEAHEAD")
  })
})
