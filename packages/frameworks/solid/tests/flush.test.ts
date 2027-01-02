import { createMachine } from "@zag-js/core"
import { flush as flushSolid } from "solid-js"
import { afterEach, expect, test, vi } from "vitest"
import { flush, renderMachine } from "./render"

const flushWarnings = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.filter((args: unknown[]) => args.some((arg) => String(arg).includes("FLUSH_IN_EFFECT_CALLBACK")))

// `open` changes run `measure` from a tracked change, like collapsible's `setInitial`
const createFlushMachine = () =>
  createMachine<any>({
    context({ bindable }) {
      return {
        open: bindable(() => ({ defaultValue: false })),
        size: bindable<number>(() => ({ defaultValue: 0 })),
      }
    },
    initialState() {
      return "idle"
    },
    watch({ track, context, action }) {
      track([() => context.get("open")], () => {
        action(["measure"])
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
        measure({ context, flush }) {
          flush(() => context.set("size", 10))
        },
      },
    },
  })

afterEach(() => {
  vi.restoreAllMocks()
})

test("does not warn when flushed from a tracked change", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  const { result, send } = renderMachine(createFlushMachine())
  await flush()

  await send({ type: "OPEN" })
  flushSolid()
  await flush()

  expect(result.context.get("open")).toBe(true)
  expect(result.context.get("size")).toBe(10)
  expect(flushWarnings(warn)).toEqual([])
})
