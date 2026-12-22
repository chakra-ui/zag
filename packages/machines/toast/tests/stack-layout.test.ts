// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { groupConnect } from "../src/toast-group.connect"
import { groupMachine } from "../src/toast-group.machine"
import { connect } from "../src/toast.connect"
import { machine } from "../src/toast.machine"
import { createToastStore } from "../src/toast.store"

const TOAST_HEIGHT = 50
const GAP = 16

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
  // @ts-expect-error jsdom has no elementFromPoint
  delete document.elementFromPoint
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

type Group = Awaited<ReturnType<typeof renderStack>>["group"]

async function renderStack(count: number) {
  const store = createToastStore({ placement: "bottom-end", overlap: true, gap: GAP })
  const group = mountMachine({
    machine: groupMachine,
    connect: (service, normalize) => groupConnect(service, normalize),
    props: { id: "group", store },
    render(bind) {
      const region = document.createElement("ol")
      bind(region, (api) => api.getGroupProps())
      return { root: region, region }
    },
  })
  regionEl = group.region

  await group.act(() => {
    for (let i = 0; i < count; i++) store.create({ title: `Toast ${i}`, duration: Infinity })
  })

  // Newest first, as the group renders them
  const toasts = group.service.context
    .get("toasts")
    .map((props: any, index: number) => mountToast({ ...props, index, parent: group.service.service }))

  await group.act(() => {})
  return { group, toasts, store }
}

function mountToast(props: any) {
  return mountMachine({
    machine,
    connect,
    props,
    render(bind) {
      const el = regionEl.appendChild(document.createElement("li"))
      bind(el, (api) => api.getRootProps())
      Object.defineProperty(el, "offsetHeight", { get: () => TOAST_HEIGHT })
      // Lives in the region, so no root for the harness to append
      return { el }
    },
  })
}

function hover(group: Group) {
  return group.send({ type: "REGION.POINTER_ENTER", placement: "bottom-end", position: { x: 10, y: 10 } })
}

function leave(group: Group) {
  return group.send({ type: "REGION.POINTER_LEAVE", placement: "bottom-end", position: { x: 10, y: 10 } })
}

describe("@zag-js/toast stack layout", () => {
  test("lays out the stack by height and gap", async () => {
    const { toasts } = await renderStack(3)

    expect(toasts.map((t) => t.service.computed("offset"))).toEqual([0, 66, 132])
  })

  test("a dismissing toast keeps its place while the rest close the gap", async () => {
    const { toasts } = await renderStack(3)

    await toasts[0].send({ type: "DISMISS" })

    expect(toasts.map((t) => t.service.computed("offset"))).toEqual([0, 0, 66])
    expect(toasts[0].service.computed("height")).toBe(TOAST_HEIGHT)
  })

  test("a toast that mounts dismissing never joins the stack", async () => {
    const { group, store } = await renderStack(2)
    const id = await group.act(() => store.create({ title: "Late", duration: Infinity }))

    const props = group.service.context.get("toasts").find((t: any) => t.id === id)
    const toast = mountToast({ ...props, message: "DISMISS", index: 0, parent: group.service.service })
    await toast.act(() => {})

    expect(group.service.context.get("heights").map((h: any) => h.id)).not.toContain(id)
  })

  test("leaves --first-height unset until the first toast is measured", async () => {
    const { group, store } = await renderStack(0)
    await group.act(() => {
      store.create({ title: "Toast 0", duration: Infinity })
      store.create({ title: "Toast 1", duration: Infinity })
    })

    expect(group.region.style.getPropertyValue("--first-height")).toBe("")
  })

  test("sets --first-height from the first measured toast", async () => {
    const { group } = await renderStack(3)

    expect(group.region.style.getPropertyValue("--first-height")).toBe(`${TOAST_HEIGHT}px`)
  })

  test("closes the gap when a toast is removed without dismissing", async () => {
    const { group, toasts, store } = await renderStack(3)

    await group.act(() => store.remove(toasts[1].service.prop("id")))

    expect(toasts[2].service.computed("offset")).toBe(66)
  })
})

describe("@zag-js/toast hover while the stack moves", () => {
  test("collapses right away when the pointer leaves a still stack", async () => {
    const { group } = await renderStack(3)
    await hover(group)
    vi.advanceTimersToNextFrame()

    await leave(group)

    expect(group.service.state.get()).toBe("overlap")
  })

  test("holds a leave until the stack settles, then keeps it expanded over a toast", async () => {
    const { group, toasts } = await renderStack(3)
    await hover(group)

    let finish!: VoidFunction
    const finished = new Promise<void>((resolve) => (finish = resolve))
    let running = [{ finished, effect: { getTiming: () => ({ iterations: 1 }) } }] as unknown as Animation[]
    toasts[1].el.getAnimations = () => running

    await toasts[0].send({ type: "DISMISS" })
    vi.advanceTimersToNextFrame()

    await leave(group)
    expect(group.service.state.get()).toBe("stack")

    document.elementFromPoint = () => toasts[1].el
    await group.act(() => {
      finish()
      running = []
    })
    vi.advanceTimersToNextFrame()
    await group.act(() => {})

    expect(group.service.state.get()).toBe("stack")
  })

  test("collapses once the stack settles when the pointer is outside", async () => {
    const { group, toasts } = await renderStack(3)
    await hover(group)

    let finish!: VoidFunction
    const finished = new Promise<void>((resolve) => (finish = resolve))
    let running = [{ finished, effect: { getTiming: () => ({ iterations: 1 }) } }] as unknown as Animation[]
    toasts[1].el.getAnimations = () => running

    await toasts[0].send({ type: "DISMISS" })
    vi.advanceTimersToNextFrame()

    await leave(group)

    document.elementFromPoint = () => document.body
    await group.act(() => {
      finish()
      running = []
    })
    vi.advanceTimersToNextFrame()
    await group.act(() => {})

    expect(group.service.state.get()).toBe("overlap")
  })
})
