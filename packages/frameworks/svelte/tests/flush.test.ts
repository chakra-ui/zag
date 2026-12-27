import { createMachine } from "@zag-js/core"
import { mount, settled, unmount } from "svelte"
import { afterEach, describe, expect, test, vi } from "vitest"
import EffectSend from "./EffectSend.svelte"
import { renderMachine } from "./render"

const flushSyncIgnored = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.filter((args: unknown[]) => args.some((arg) => String(arg).includes("flush_sync_ignored")))

// OPEN runs `open` and `log` through `flush`, like popover's `invokeOnOpen`
function createFlushMachine(log: string[]) {
  return createMachine<any>({
    context({ bindable }) {
      return {
        open: bindable(() => ({ defaultValue: false })),
      }
    },
    initialState() {
      return "idle"
    },
    states: {
      idle: {
        on: {
          OPEN: { actions: ["open", "logFirst", "logSecond"] },
        },
      },
    },
    implementations: {
      actions: {
        open({ context, flush }) {
          flush(() => {
            context.set("open", true)
          })
        },
        logFirst({ flush }) {
          flush(() => log.push("first"))
        },
        logSecond({ flush }) {
          flush(() => log.push("second"))
        },
      },
    },
  })
}

describe("flush", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test("does not warn when called from a tracked change", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    const machine = createMachine<any>({
      context({ bindable }) {
        return {
          open: bindable(() => ({ defaultValue: false })),
          initial: bindable(() => ({ defaultValue: false })),
        }
      },
      initialState() {
        return "idle"
      },
      watch({ track, context, action }) {
        track([() => context.get("open")], () => {
          action(["setInitial"])
        })
      },
      states: {
        idle: {
          on: {
            OPEN: { actions: ["open"] },
          },
        },
      },
      implementations: {
        actions: {
          open({ context }) {
            context.set("open", true)
          },
          setInitial({ context, flush }) {
            flush(() => {
              context.set("initial", true)
            })
          },
        },
      },
    })

    const { result, send, cleanup } = renderMachine(machine)
    await send({ type: "OPEN" })

    expect(result.current.context.get("initial")).toBe(true)
    expect(flushSyncIgnored(warn)).toEqual([])
    await cleanup()
  })

  test("applies the updates made in the callback before returning to the caller", async () => {
    const seen: boolean[] = []

    const machine = createMachine<any>({
      context({ bindable }) {
        return {
          open: bindable(() => ({ defaultValue: false })),
        }
      },
      initialState() {
        return "idle"
      },
      states: {
        idle: {
          on: {
            OPEN: { actions: ["open"] },
          },
        },
      },
      implementations: {
        actions: {
          open({ context, flush }) {
            flush(() => {
              context.set("open", true)
              seen.push(context.get("open"))
            })
          },
        },
      },
    })

    const { result, send, cleanup } = renderMachine(machine)
    await send({ type: "OPEN" })

    expect(seen).toEqual([true])
    expect(result.current.context.get("open")).toBe(true)
    await cleanup()
  })

  test("does not warn when called for an event sent by a user effect", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const target = document.createElement("div")
    const log: string[] = []

    const app = mount(EffectSend, {
      target,
      props: { machine: createFlushMachine(log), event: { type: "OPEN" }, contextKey: "open" },
    })
    await settled()
    app.fire()
    await settled()

    expect(target.querySelector("output")?.textContent).toBe("true")
    expect(flushSyncIgnored(warn)).toEqual([])
    await unmount(app)
  })

  test("runs callbacks in the order they were flushed", async () => {
    const log: string[] = []

    const { result, send, cleanup } = renderMachine(createFlushMachine(log))
    await send({ type: "OPEN" })

    expect(log).toEqual(["first", "second"])
    expect(result.current.context.get("open")).toBe(true)
    await cleanup()
  })
})
