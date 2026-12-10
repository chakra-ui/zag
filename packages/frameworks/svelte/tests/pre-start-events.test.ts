import { afterEach, describe, expect, test } from "vitest"
import { createMachine } from "@zag-js/core"
import { mount, settled, unmount } from "svelte"
import FocusOnMount from "./FocusOnMount.svelte"

let log: string[] = []

const machine = createMachine<any>({
  initialState() {
    return "idle"
  },
  states: {
    idle: {
      on: {
        FOCUS: { target: "focused", actions: ["log"] },
      },
    },
    focused: {
      on: {
        TYPE: { actions: ["log"] },
      },
    },
  },
  implementations: {
    actions: {
      log({ event }) {
        log.push(event.type)
      },
    },
  },
})

async function renderFocusOnMount() {
  let service: any
  const target = document.body.appendChild(document.createElement("div"))
  const app = mount(FocusOnMount, {
    target,
    props: {
      machine,
      onReady(value: any) {
        service = value
      },
    },
  })
  await settled()
  return {
    service,
    cleanup: async () => {
      await unmount(app)
      target.remove()
    },
  }
}

afterEach(() => {
  log = []
})

describe("events sent before the machine starts", () => {
  test("handles them in order once started", async () => {
    const { service, cleanup } = await renderFocusOnMount()
    expect(service.state.get()).toBe("focused")
    expect(log).toEqual(["FOCUS", "TYPE"])
    await cleanup()
  })

  test("drops events sent after unmount", async () => {
    const { service, cleanup } = await renderFocusOnMount()
    await cleanup()

    service.send({ type: "TYPE" })
    await settled()
    expect(log).toEqual(["FOCUS", "TYPE"])
  })
})
