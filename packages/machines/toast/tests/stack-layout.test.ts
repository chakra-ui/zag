// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import { groupMachine } from "../src/toast-group.machine"
import { machine } from "../src/toast.machine"
import { createToastStore } from "../src/toast.store"
import { getGroupPlacementStyle } from "../src/toast.utils"

const TOAST_HEIGHT = 50
const GAP = 16

let services: VanillaMachine<any>[] = []
let regionEl: HTMLElement

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  // Pointer over the stack unless a test moves it
  document.elementFromPoint = () => regionEl
})

afterEach(() => {
  services.forEach((service) => service.stop())
  services = []
  document.body.innerHTML = ""
  // @ts-expect-error jsdom has no elementFromPoint
  delete document.elementFromPoint
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

async function flush() {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

async function renderStack(count: number) {
  const store = createToastStore({ placement: "bottom-end", overlap: true, gap: GAP })
  const group = new VanillaMachine(groupMachine, { id: "group", store })
  services.push(group)
  group.start()

  regionEl = document.body.appendChild(document.createElement("ol"))
  regionEl.id = "toast-group:bottom-end"

  for (let i = 0; i < count; i++) store.create({ title: `Toast ${i}`, duration: Infinity })
  await flush()

  // Newest first, as the group renders them
  const toasts = group.service.context.get("toasts").map((props: any, index: number) => {
    const el = regionEl.appendChild(document.createElement("li"))
    el.id = `toast:${props.id}`
    el.dataset.scope = "toast"
    el.dataset.part = "root"
    Object.defineProperty(el, "offsetHeight", { get: () => TOAST_HEIGHT })

    const toast = new VanillaMachine(machine, { ...props, index, parent: group.service })
    services.push(toast)
    toast.start()
    return { service: toast.service, el }
  })

  await flush()
  return { group: group.service, toasts, store }
}

function hover(group: any) {
  group.send({ type: "REGION.POINTER_ENTER", placement: "bottom-end", position: { x: 10, y: 10 } })
}

function leave(group: any) {
  group.send({ type: "REGION.POINTER_LEAVE", placement: "bottom-end", position: { x: 10, y: 10 } })
}

describe("@zag-js/toast stack layout", () => {
  test("lays out the stack by height and gap", async () => {
    const { toasts } = await renderStack(3)

    expect(toasts.map((t) => t.service.computed("offset"))).toEqual([0, 66, 132])
  })

  test("a dismissing toast keeps its place while the rest close the gap", async () => {
    const { toasts } = await renderStack(3)

    toasts[0].service.send({ type: "DISMISS" })
    await flush()

    expect(toasts.map((t) => t.service.computed("offset"))).toEqual([0, 0, 66])
    expect(toasts[0].service.computed("height")).toBe(TOAST_HEIGHT)
  })

  test("a toast that mounts dismissing never joins the stack", async () => {
    const { group, store } = await renderStack(2)
    const id = store.create({ title: "Late", duration: Infinity })
    await flush()

    const props = group.context.get("toasts").find((t: any) => t.id === id)
    const el = regionEl.appendChild(document.createElement("li"))
    el.id = `toast:${id}`
    Object.defineProperty(el, "offsetHeight", { get: () => TOAST_HEIGHT })
    const toast = new VanillaMachine(machine, { ...props, message: "DISMISS", index: 0, parent: group })
    services.push(toast)
    toast.start()
    await flush()

    expect(group.context.get("heights").map((h: any) => h.id)).not.toContain(id)
  })

  test("closes the gap when a toast is removed without dismissing", async () => {
    const { toasts, store } = await renderStack(3)

    store.remove(toasts[1].service.prop("id"))
    await flush()

    expect(toasts[2].service.computed("offset")).toBe(66)
  })

  test("omits --first-height until the first toast height is measured", async () => {
    const store = createToastStore({ placement: "bottom-end", overlap: true, gap: GAP })
    const group = new VanillaMachine(groupMachine, { id: "group", store })
    services.push(group)
    group.start()

    expect(getGroupPlacementStyle(group.service, "bottom-end")["--first-height"]).toBeUndefined()

    group.service.context.set("heights", [{ id: "t1", height: TOAST_HEIGHT }])
    expect(getGroupPlacementStyle(group.service, "bottom-end")["--first-height"]).toBe(`${TOAST_HEIGHT}px`)
  })
})

describe("@zag-js/toast hover while the stack moves", () => {
  test("collapses right away when the pointer leaves a still stack", async () => {
    const { group } = await renderStack(3)
    hover(group)
    await flush()
    vi.advanceTimersToNextFrame()

    leave(group)
    await flush()

    expect(group.state.get()).toBe("overlap")
  })

  test("holds a leave until the stack settles, then keeps it expanded over a toast", async () => {
    const { group, toasts } = await renderStack(3)
    hover(group)
    await flush()

    let finish!: VoidFunction
    const finished = new Promise<void>((resolve) => (finish = resolve))
    let running = [{ finished, effect: { getTiming: () => ({ iterations: 1 }) } }] as unknown as Animation[]
    toasts[1].el.getAnimations = () => running

    toasts[0].service.send({ type: "DISMISS" })
    await flush()
    vi.advanceTimersToNextFrame()

    leave(group)
    await flush()
    expect(group.state.get()).toBe("stack")

    document.elementFromPoint = () => toasts[1].el
    finish()
    running = []
    await flush()
    vi.advanceTimersToNextFrame()
    await flush()

    expect(group.state.get()).toBe("stack")
  })

  test("collapses once the stack settles when the pointer is outside", async () => {
    const { group, toasts } = await renderStack(3)
    hover(group)
    await flush()

    let finish!: VoidFunction
    const finished = new Promise<void>((resolve) => (finish = resolve))
    let running = [{ finished, effect: { getTiming: () => ({ iterations: 1 }) } }] as unknown as Animation[]
    toasts[1].el.getAnimations = () => running

    toasts[0].service.send({ type: "DISMISS" })
    await flush()
    vi.advanceTimersToNextFrame()

    leave(group)
    await flush()

    document.elementFromPoint = () => document.body
    finish()
    running = []
    await flush()
    vi.advanceTimersToNextFrame()
    await flush()

    expect(group.state.get()).toBe("overlap")
  })
})
