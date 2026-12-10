import { describe, expect, test } from "vitest"
import { createMachine, type RunningMachine, subscribeMachines } from "@zag-js/core"
import { VanillaMachine } from "../src"

const machine = createMachine<any>({
  initialState() {
    return "idle"
  },
  states: {
    idle: { on: { GO: { target: "busy" } } },
    busy: {},
  },
})

function listen() {
  const running = new Set<RunningMachine>()
  const stop = subscribeMachines({
    onStart: (machine) => running.add(machine),
    onStop: (machine) => running.delete(machine),
  })
  return { running, stop }
}

describe("registry", () => {
  test("registers the machine between start and stop", () => {
    const { running, stop } = listen()

    const instance = new VanillaMachine(machine, { id: "rig" })
    expect(running.size).toBe(0)
    instance.start()
    expect(running.size).toBe(1)
    const [entry] = running
    expect(entry.machine).toBe(machine)
    expect(entry.getService().scope.id).toBe("rig")

    instance.stop()
    expect(running.size).toBe(0)
    stop()
  })

  test("its service sends events and reads the latest props", async () => {
    const { running, stop } = listen()
    const instance = new VanillaMachine(machine, { id: "rig", label: "first" })
    instance.start()
    const [entry] = running

    entry.getService().send({ type: "GO" })
    await Promise.resolve()
    expect(entry.getService().state.get()).toBe("busy")

    instance.updateProps({ label: "second" })
    expect(entry.getService().prop("label")).toBe("second")

    instance.stop()
    stop()
  })

  test("a machine stopped before it starts never registers", () => {
    const { running, stop } = listen()

    new VanillaMachine(machine).stop()

    expect(running.size).toBe(0)
    stop()
  })
})
