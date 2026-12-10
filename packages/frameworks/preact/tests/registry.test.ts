import { describe, expect, test } from "vitest"
import { createMachine, type RunningMachine, subscribeMachines } from "@zag-js/core"
import { flush, renderWithProps } from "./render"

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
  test("registers the machine while it runs", async () => {
    const { running, stop } = listen()

    const view = await renderWithProps(machine, { id: "rig" })
    expect(running.size).toBe(1)
    const [entry] = running
    expect(entry.machine).toBe(machine)
    expect(entry.getService().scope.id).toBe("rig")

    view.unmount()
    await flush()
    expect(running.size).toBe(0)
    stop()
  })

  test("its service sends events and reads the latest props", async () => {
    const { running, stop } = listen()
    const view = await renderWithProps(machine, { id: "rig", label: "first" })
    const [entry] = running

    entry.getService().send({ type: "GO" })
    await flush()
    expect(entry.getService().state.get()).toBe("busy")

    await view.setProps({ label: "second" })
    expect(entry.getService().prop("label")).toBe("second")

    view.unmount()
    stop()
  })
})
