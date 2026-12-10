import { describe, expect, test } from "vitest"
import { createMachine, type RunningMachine, subscribeMachines } from "@zag-js/core"
import { render } from "@testing-library/react"
import { StrictMode } from "react"
import { useMachine } from "../src"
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

  test("registers once under strict mode", async () => {
    const { running, stop } = listen()
    const starts: RunningMachine[] = []
    const stopCounting = subscribeMachines({ onStart: (machine) => starts.push(machine) })

    const { unmount } = render(
      <StrictMode>
        <Rig />
      </StrictMode>,
    )
    await flush()
    expect(starts.length).toBe(1)
    expect(running.size).toBe(1)

    unmount()
    expect(running.size).toBe(0)
    stopCounting()
    stop()
  })

  test("a machine unmounted before it starts never registers", async () => {
    const { running, stop } = listen()

    const { unmount } = render(<Rig />)
    unmount()
    await flush()

    expect(running.size).toBe(0)
    stop()
  })
})

const counter = createMachine<any>({
  props: ({ props }) => props,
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

describe("registry / subscribe", () => {
  test("hears an event change the context", async () => {
    const { running, stop } = listen()
    const view = await renderWithProps(counter, { id: "rig" })
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    await view.send({ type: "SET", value: 5 })
    await flush()

    expect(heard.at(-1)).toBe("idle:5")
    stopHearing()
    view.unmount()
    stop()
  })

  test("hears an event change the state", async () => {
    const { running, stop } = listen()
    const view = await renderWithProps(counter, { id: "rig" })
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    await view.send({ type: "GO" })
    await flush()

    expect(heard.at(-1)).toBe("busy:0")
    stopHearing()
    view.unmount()
    stop()
  })

  test("hears the app change a controlled value", async () => {
    const { running, stop } = listen()
    const view = await renderWithProps(counter, { id: "rig", value: 1 })
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    await view.setProps({ value: 9 })
    await flush()

    expect(heard.at(-1)).toBe("idle:9")
    stopHearing()
    view.unmount()
    stop()
  })

  test("hears nothing once it stops", async () => {
    const { running, stop } = listen()
    const view = await renderWithProps(counter, { id: "rig" })
    const [entry] = running
    const { heard, stop: stopHearing } = hear(entry)

    stopHearing()
    await view.send({ type: "SET", value: 5 })
    await flush()

    expect(heard).toEqual([])
    view.unmount()
    stop()
  })
})

function Rig() {
  useMachine<any>(machine, { id: "rig" })
  return null
}
