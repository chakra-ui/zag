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

const counter = createMachine<any>({
  initialState: () => "idle",
  context: ({ bindable, prop }) => ({
    value: bindable(() => ({
      defaultValue: 0,
      value: prop("value"),
      onChange: (value: number) => prop("onValueChange")?.(value),
    })),
  }),
  states: {
    idle: { on: { SET: { actions: ["set"] }, GO: { target: "busy" } } },
    busy: {},
  },
  implementations: {
    actions: { set: ({ context, event }: any) => context.set("value", event.value) },
  },
})

function hear(entry: RunningMachine) {
  const heard: string[] = []
  const stop = entry.subscribe(() => {
    const service = entry.getService()
    heard.push(`${service.state.get()}:${service.context.get("value")}`)
  })
  return { heard, stop }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

describe("registry / subscribe", () => {
  test("hears an event change the context", async () => {
    const { running, stop } = listen()
    const instance = new VanillaMachine(counter, { id: "rig" })
    instance.start()
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    instance.send({ type: "SET", value: 5 })
    await settle()

    expect(heard.at(-1)).toBe("idle:5")
    stopHearing()
    instance.stop()
    stop()
  })

  test("hears an event change the state", async () => {
    const { running, stop } = listen()
    const instance = new VanillaMachine(counter, { id: "rig" })
    instance.start()
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    instance.send({ type: "GO" })
    await settle()

    expect(heard.at(-1)).toBe("busy:0")
    stopHearing()
    instance.stop()
    stop()
  })

  test("hears the app change a controlled value", async () => {
    const { running, stop } = listen()
    const instance = new VanillaMachine(counter, { id: "rig", value: 1 })
    instance.start()
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    instance.updateProps({ value: 9 })
    await settle()

    expect(heard.at(-1)).toBe("idle:9")
    stopHearing()
    instance.stop()
    stop()
  })

  test("hears nothing once it stops", async () => {
    const { running, stop } = listen()
    const instance = new VanillaMachine(counter, { id: "rig" })
    instance.start()
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    stopHearing()
    instance.send({ type: "SET", value: 5 })
    await settle()

    expect(heard).toEqual([])
    instance.stop()
    stop()
  })
})
