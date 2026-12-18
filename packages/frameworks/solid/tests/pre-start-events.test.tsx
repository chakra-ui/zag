import { afterEach, describe, expect, test } from "vitest"
import { render } from "@solidjs/testing-library"
import { createMachine } from "@zag-js/core"
import { useMachine } from "../src/machine"
import { flush } from "./render"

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

let service: any
let log: string[] = []

function Input() {
  service = useMachine(machine)
  return (
    <input
      ref={() => {
        // Sent during render, before the machine starts
        service.send({ type: "FOCUS" })
        service.send({ type: "TYPE" })
      }}
    />
  )
}

afterEach(() => {
  service = undefined
  log = []
})

describe("events sent before the machine starts", () => {
  test("handles events sent from a ref callback, in order", async () => {
    const view = render(() => <Input />)
    await flush()

    expect(service.state.get()).toBe("focused")
    expect(log).toEqual(["FOCUS", "TYPE"])
    view.unmount()
  })

  test("drops events sent after unmount", async () => {
    const view = render(() => <Input />)
    await flush()
    const unmounted = service
    view.unmount()
    await flush()

    unmounted.send({ type: "TYPE" })
    await flush()
    expect(log).toEqual(["FOCUS", "TYPE"])
  })
})
