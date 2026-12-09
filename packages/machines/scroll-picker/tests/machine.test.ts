// @vitest-environment jsdom

import { createNormalizer, type PropTypes } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { collection as createCollection } from "../src/scroll-picker.collection"
import { connect } from "../src/scroll-picker.connect"
import { machine } from "../src/scroll-picker.machine"
import type { ScrollPickerProps } from "../src/scroll-picker.types"

const normalizeProps = createNormalizer((props) => props) as any

const items = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "solid", label: "Solid" },
  { value: "angular", label: "Angular", disabled: true },
  { value: "preact", label: "Preact" },
  { value: "lit", label: "Lit" },
]

let cleanupFns: Array<() => void> = []

function setup(props: Partial<ScrollPickerProps<(typeof items)[number]>> = {}) {
  const changes: Array<{ value: string | null; reason: string | undefined }> = []
  const scrollToCalls: Array<ScrollToOptions | undefined> = []

  const collection = createCollection({
    items,
    isItemDisabled: (item) => !!item.disabled,
  })

  const rootEl = document.createElement("div")
  const viewportEl = document.createElement("div")
  rootEl.appendChild(viewportEl)
  document.body.appendChild(rootEl)

  const service = new VanillaMachine(machine as any, {
    id: "picker",
    collection,
    defaultValue: "svelte",
    itemHeight: 36,
    onValueChange(details: any) {
      changes.push({ value: details.value, reason: details.reason })
    },
    ...props,
  })

  const render = () => {
    const api = connect<PropTypes>(service.service as any, normalizeProps)
    const vpProps = api.getViewportProps() as Record<string, any>
    viewportEl.id = vpProps.id
    viewportEl.style.scrollSnapType = vpProps.style.scrollSnapType
    return api
  }

  // jsdom lacks scrollTo on Element
  viewportEl.scrollTo = ((options?: ScrollToOptions) => {
    scrollToCalls.push(options)
  }) as any

  render()
  const unsub = service.subscribe(render)
  service.start()

  cleanupFns.push(() => {
    unsub()
    service.stop()
    rootEl.remove()
  })

  const send = async (event: Record<string, any>) => {
    service.send(event as any)
    await vi.advanceTimersByTimeAsync(0)
  }

  const getApi = () => connect<PropTypes>(service.service as any, normalizeProps)

  return { service, viewportEl, changes, scrollToCalls, send, getApi }
}

describe("scroll-picker / quick drag settling", () => {
  const scrollEndDescriptor = Object.getOwnPropertyDescriptor(window, "onscrollend")

  beforeEach(() => {
    ;(window as any).onscrollend = null
    vi.useFakeTimers()
  })

  afterEach(() => {
    for (const fn of cleanupFns.splice(0)) fn()
    vi.useRealTimers()
    delete (window as any).onscrollend
    if (scrollEndDescriptor) {
      Object.defineProperty(window, "onscrollend", scrollEndDescriptor)
    }
  })

  test("ignores a pending drag scrollend timer after DRAG.END begins settling", async () => {
    const { viewportEl, changes, send, getApi } = setup({ defaultValue: "svelte" })

    await send({ type: "VIEWPORT.POINTER_DOWN", point: { x: 0, y: 100 }, pointerId: 1 })
    await send({ type: "DRAG.MOVE", offset: { x: 0, y: -25 } })

    // Native scrollend fired at the end of drag, scheduling trackScrollEnd's 0ms timer
    viewportEl.dispatchEvent(new Event("scrollend"))

    // Quick flick ends before the 0ms timer drains, flinging toward "lit" (row 6)
    await send({ type: "DRAG.END", moved: true, velocity: { x: 0, y: -0.72 } })
    expect(changes).toEqual([{ value: "lit", reason: "drag" }])
    expect(getApi().getViewportProps().style.scrollSnapType).toBe("none")

    // Stale timer runs: must not commit intermediate row "solid"
    await vi.advanceTimersByTimeAsync(20)
    expect(changes).toEqual([{ value: "lit", reason: "drag" }])

    // Smooth fling reaches target row "lit" (row 6 -> top 216)
    viewportEl.scrollTop = 216
    viewportEl.dispatchEvent(new Event("scroll"))
    viewportEl.dispatchEvent(new Event("scrollend"))
    await vi.advanceTimersByTimeAsync(10)

    expect(changes).toEqual([{ value: "lit", reason: "drag" }])
    expect(getApi().scrolling).toBe(false)
    expect(getApi().getViewportProps().style.scrollSnapType).toBe("y mandatory")
  })

  test("ignores a stale native scrollend event mid-fling even over a disabled item", async () => {
    const { viewportEl, changes, scrollToCalls, send, getApi } = setup({ defaultValue: "preact" })

    await send({ type: "VIEWPORT.POINTER_DOWN", point: { x: 0, y: 100 }, pointerId: 1 })
    // Dragged onto disabled row 4 ("angular", top 145) with upward velocity toward "react" (row 0)
    await send({ type: "DRAG.MOVE", offset: { x: 0, y: 35 } })
    await send({ type: "DRAG.END", moved: true, velocity: { x: 0, y: 0.72 } })

    expect(changes).toEqual([{ value: "react", reason: "drag" }])
    expect(scrollToCalls.at(-1)).toMatchObject({ top: 0 })

    // Stale native scroll + scrollend from the last drag scroll arrive while still at row 4 ("angular")
    viewportEl.dispatchEvent(new Event("scroll"))
    viewportEl.dispatchEvent(new Event("scrollend"))
    await vi.advanceTimersByTimeAsync(20)

    // Smooth scroll continues past "angular" without redirecting to "preact"
    expect(changes).toEqual([{ value: "react", reason: "drag" }])
    expect(scrollToCalls).toHaveLength(1)

    viewportEl.scrollTop = 100
    viewportEl.dispatchEvent(new Event("scroll"))
    await vi.advanceTimersByTimeAsync(50)

    viewportEl.scrollTop = 0
    viewportEl.dispatchEvent(new Event("scroll"))
    viewportEl.dispatchEvent(new Event("scrollend"))
    await vi.advanceTimersByTimeAsync(10)

    expect(changes).toEqual([{ value: "react", reason: "drag" }])
    expect(getApi().value).toBe("react")
    expect(getApi().scrolling).toBe(false)
  })

  test("commits the resting row if scrolling genuinely pauses away from the fling target", async () => {
    const { viewportEl, changes, send, getApi } = setup({ defaultValue: "svelte" })

    await send({ type: "VIEWPORT.POINTER_DOWN", point: { x: 0, y: 100 }, pointerId: 1 })
    await send({ type: "DRAG.MOVE", offset: { x: 0, y: -25 } })
    await send({ type: "DRAG.END", moved: true, velocity: { x: 0, y: -0.72 } })
    expect(changes).toEqual([{ value: "lit", reason: "drag" }])

    // Scroll stops at "solid" (row 3 -> top 108) without further scroll events
    viewportEl.scrollTop = 108
    viewportEl.dispatchEvent(new Event("scroll"))
    viewportEl.dispatchEvent(new Event("scrollend"))
    await vi.advanceTimersByTimeAsync(160)

    expect(changes).toEqual([
      { value: "lit", reason: "drag" },
      { value: "solid", reason: "scroll" },
    ])
    expect(getApi().scrolling).toBe(false)
    expect(getApi().getViewportProps().style.scrollSnapType).toBe("y mandatory")
  })
})
