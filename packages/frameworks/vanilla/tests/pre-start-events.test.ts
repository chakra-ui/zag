import { afterEach, describe, expect, test } from "vitest"
import { createMachine } from "@zag-js/core"
import { VanillaMachine } from "../src"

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

afterEach(() => {
  log = []
})

describe("events sent before the machine starts", () => {
  test("handles them in order once started", async () => {
    const service = new VanillaMachine(machine)
    service.send({ type: "FOCUS" })
    service.send({ type: "TYPE" })
    expect(log).toEqual([])

    service.start()
    await Promise.resolve()
    expect(service.state.get()).toBe("focused")
    expect(log).toEqual(["FOCUS", "TYPE"])
    service.stop()
  })

  test("drops events sent after stop", async () => {
    const service = new VanillaMachine(machine)
    service.start()
    service.send({ type: "FOCUS" })
    await Promise.resolve()
    service.stop()

    service.send({ type: "TYPE" })
    await Promise.resolve()
    expect(log).toEqual(["FOCUS"])
  })
})
