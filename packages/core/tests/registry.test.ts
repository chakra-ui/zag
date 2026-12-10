import { describe, expect, test } from "vitest"
import { type RunningMachine, registerMachine, subscribeMachines } from "../src"

const running = (): RunningMachine => ({ machine: {} as any, getService: () => ({}) as any, subscribe: () => () => {} })

function listen() {
  const events: string[] = []
  const stop = subscribeMachines({
    onStart: () => events.push("start"),
    onStop: () => events.push("stop"),
  })
  return { events, stop }
}

describe("registry / subscribeMachines", () => {
  test("hears machines start and stop until it stops listening", () => {
    const { events, stop } = listen()

    const unregister = registerMachine(running())
    unregister()
    stop()
    registerMachine(running())()

    expect(events).toEqual(["start", "stop"])
  })

  test("hears the machines already running when it subscribes", () => {
    const unregister = registerMachine(running())
    const { events, stop } = listen()

    expect(events).toEqual(["start"])
    unregister()
    expect(events).toEqual(["start", "stop"])
    stop()
  })

  test("tells every listener", () => {
    const first = listen()
    const second = listen()

    registerMachine(running())()
    first.stop()
    second.stop()

    expect(first.events).toEqual(["start", "stop"])
    expect(second.events).toEqual(["start", "stop"])
  })

  test("a listener may handle only starts", () => {
    const heard: RunningMachine[] = []
    const stop = subscribeMachines({ onStart: (machine) => heard.push(machine) })

    const machine = running()
    registerMachine(machine)()
    stop()

    expect(heard).toEqual([machine])
  })
})

describe("registry / registerMachine", () => {
  test("reports a stop once, however often it's called", () => {
    const { events, stop } = listen()

    const unregister = registerMachine(running())
    unregister()
    unregister()
    stop()

    expect(events).toEqual(["start", "stop"])
  })

  test("a stopped machine isn't replayed to a later listener", () => {
    registerMachine(running())()
    const { events, stop } = listen()

    expect(events).toEqual([])
    stop()
  })
})
