import { createMachine } from "@zag-js/core"
import { mount, settled, unmount } from "svelte"
import { afterEach, describe, expect, test, vi } from "vitest"
import EffectSend from "./EffectSend.svelte"
import { renderMachine } from "./render"

const flushSyncIgnored = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.filter((args: unknown[]) => args.some((arg) => String(arg).includes("flush_sync_ignored")))

interface SyncMachineOptions {
  onCountChange?: (next: number, prev: number | undefined) => void
  onSet?: (count: number) => void
}

// `count` is a sync bindable; SET writes it, `open` changes run SET from a tracked change
function createSyncMachine(options: SyncMachineOptions = {}) {
  return createMachine<any>({
    props({ props }) {
      return props
    },
    context({ bindable, prop }) {
      return {
        open: bindable(() => ({ defaultValue: false })),
        count: bindable<number>(() => ({
          defaultValue: 0,
          value: prop("count"),
          sync: true,
          onChange(next, prev) {
            options.onCountChange?.(next, prev)
          },
        })),
      }
    },
    initialState() {
      return "idle"
    },
    watch({ track, context, action }) {
      track([() => context.get("open")], () => {
        action(["increment"])
      })
    },
    states: {
      idle: {
        on: {
          OPEN: { actions: ["open"] },
          INCREMENT: { actions: ["increment"] },
          INCREMENT_TWICE: { actions: ["increment", "increment"] },
          SET_SAME: { actions: ["setSame"] },
        },
      },
    },
    implementations: {
      actions: {
        open({ context }) {
          context.set("open", true)
        },
        increment({ context }) {
          context.set("count", (prev: number) => prev + 1)
          options.onSet?.(context.get("count"))
        },
        setSame({ context }) {
          context.set("count", context.get("count"))
        },
      },
    },
  })
}

describe("sync bindable", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test("does not warn when set from a tracked change", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    const { result, send, cleanup } = renderMachine(createSyncMachine())
    await send({ type: "OPEN" })

    expect(result.current.context.get("count")).toBe(1)
    expect(flushSyncIgnored(warn)).toEqual([])
    await cleanup()
  })

  test("does not warn when set from an event sent by a user effect", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const target = document.createElement("div")

    const app = mount(EffectSend, {
      target,
      props: { machine: createSyncMachine(), event: { type: "INCREMENT" }, contextKey: "count" },
    })
    await settled()
    app.fire()
    await settled()

    expect(target.querySelector("output")?.textContent).toBe("1")
    expect(flushSyncIgnored(warn)).toEqual([])
    await unmount(app)
  })

  test("reads the new value right after it is set", async () => {
    const seen: number[] = []

    const { send, cleanup } = renderMachine(createSyncMachine({ onSet: (count) => seen.push(count) }))
    await send({ type: "INCREMENT" })

    expect(seen).toEqual([1])
    await cleanup()
  })

  test("applies functional updates in order within one transition", async () => {
    const seen: number[] = []

    const { result, send, cleanup } = renderMachine(createSyncMachine({ onSet: (count) => seen.push(count) }))
    await send({ type: "INCREMENT_TWICE" })

    expect(seen).toEqual([1, 2])
    expect(result.current.context.get("count")).toBe(2)
    await cleanup()
  })

  test("calls onChange with the next and previous value", async () => {
    const onCountChange = vi.fn()

    const { send, cleanup } = renderMachine(createSyncMachine({ onCountChange }))
    await send({ type: "INCREMENT" })
    await send({ type: "INCREMENT" })

    expect(onCountChange.mock.calls).toEqual([
      [1, 0],
      [2, 1],
    ])
    await cleanup()
  })

  test("does not call onChange when the value is unchanged", async () => {
    const onCountChange = vi.fn()

    const { send, cleanup } = renderMachine(createSyncMachine({ onCountChange }))
    await send({ type: "SET_SAME" })

    expect(onCountChange).not.toHaveBeenCalled()
    await cleanup()
  })

  test("keeps a controlled value and reports the requested one", async () => {
    const onCountChange = vi.fn()

    const { result, send, cleanup } = renderMachine(createSyncMachine({ onCountChange }), { count: 5 })
    await send({ type: "INCREMENT" })

    expect(onCountChange).toHaveBeenCalledWith(6, 5)
    expect(result.current.context.get("count")).toBe(5)
    await cleanup()
  })

  test("renders the new value once the update settles", async () => {
    const target = document.createElement("div")

    const app = mount(EffectSend, {
      target,
      props: { machine: createSyncMachine(), event: { type: "INCREMENT_TWICE" }, contextKey: "count" },
    })
    await settled()
    expect(target.querySelector("output")?.textContent).toBe("0")

    app.fire()
    await settled()

    expect(target.querySelector("output")?.textContent).toBe("2")
    await unmount(app)
  })

  test("applies both transitions when two events are sent in the same task", async () => {
    const entered: string[] = []
    const machine = createMachine<any>({
      initialState() {
        return "closed"
      },
      states: {
        closed: {
          entry: ["logClosed"],
          on: { OPEN: { target: "open" } },
        },
        open: {
          entry: ["logOpen"],
          on: { CLOSE: { target: "closed" } },
        },
      },
      implementations: {
        actions: {
          logClosed: () => entered.push("closed"),
          logOpen: () => entered.push("open"),
        },
      },
    })

    const { result, send, cleanup } = renderMachine(machine)
    await send({ type: "NOOP" })
    result.current.send({ type: "OPEN" })
    result.current.send({ type: "CLOSE" })
    await settled()

    expect(entered).toEqual(["closed", "open", "closed"])
    expect(result.current.state.get()).toBe("closed")
    await cleanup()
  })
})
