import { createMachine } from "@zag-js/core"
import { afterEach, describe, expect, test, vi } from "vitest"
import { renderMachine } from "./render"

const flushSyncIgnored = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.filter((args: unknown[]) => args.some((arg) => String(arg).includes("flush_sync_ignored")))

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
})
