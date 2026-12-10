// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/carousel.connect"
import { machine } from "../src/carousel.machine"
import type { CarouselProps } from "../src/carousel.types"

const normalizeProps = createNormalizer((props) => props) as any

const flush = () => Promise.resolve()

function setup(props: Partial<CarouselProps> = {}) {
  const service = new VanillaMachine(machine, { id: "carousel", count: 3, autoPlay: { delay: 1000 }, ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, service }
}

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state)
  document.dispatchEvent(new Event("visibilitychange"))
}

function pointerEnter(api: () => ReturnType<typeof connect>, pointerType = "mouse") {
  api().getRootProps().onPointerEnter({ pointerType })
}

function pointerLeave(api: () => ReturnType<typeof connect>, pointerType = "mouse") {
  api().getRootProps().onPointerLeave({ pointerType })
}

describe("@zag-js/carousel autoplay resume", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", Observer)
    vi.stubGlobal("ResizeObserver", Observer)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test("resuming on the same page finishes its countdown instead of starting it over", async () => {
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(600)
    api().pause()
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    api().play()
    await flush()

    await vi.advanceTimersByTimeAsync(399)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)

    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(2)
  })

  test("counts every pause on the page against its delay", async () => {
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(300)
    api().pause()
    await flush()
    api().play()
    await flush()
    await vi.advanceTimersByTimeAsync(300)
    api().pause()
    await flush()
    api().play()
    await flush()

    await vi.advanceTimersByTimeAsync(399)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("a page changed while paused starts a full countdown", async () => {
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(600)
    api().pause()
    await flush()
    api().scrollTo(2)
    await flush()
    api().play()
    await flush()

    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(0)
  })

  test("toggling the controlled playing prop resumes the same way", async () => {
    const { api, service } = setup({ playing: true })
    await vi.advanceTimersByTimeAsync(600)
    service.updateProps({ id: "carousel", count: 3, autoPlay: { delay: 1000 }, playing: false })
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    service.updateProps({ id: "carousel", count: 3, autoPlay: { delay: 1000 }, playing: true })
    await flush()

    await vi.advanceTimersByTimeAsync(399)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("keeps the full delay between pages while it runs", async () => {
    const { api } = setup()

    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(2)
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(0)
  })

  test("coming back to the paused page while paused starts a full countdown", async () => {
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(600)
    api().pause()
    await flush()
    api().scrollTo(1)
    await flush()
    api().scrollTo(0)
    await flush()
    api().play()
    await flush()

    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("a hidden tab holds the page and showing it finishes its delay", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ onPlayingChange })
    await vi.advanceTimersByTimeAsync(700)
    setVisibility("hidden")
    await flush()
    expect(api().isPlaying).toBe(true)

    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)
    setVisibility("visible")
    await flush()
    expect(onPlayingChange).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(299)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("stops on the last page when it can't loop", async () => {
    const { api } = setup({ loop: false })
    await vi.advanceTimersByTimeAsync(2000)
    expect(api().page).toBe(2)
    expect(api().isPlaying).toBe(true)

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(2)
    expect(api().isPlaying).toBe(false)

    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(2)
  })

  test("reports stop and start, while page turns go to onPageChange", async () => {
    const onPlayingChange = vi.fn()
    const onPageChange = vi.fn()
    const { api } = setup({ onPlayingChange, onPageChange })

    await vi.advanceTimersByTimeAsync(2000)
    expect(onPlayingChange).not.toHaveBeenCalled()
    expect(onPageChange.mock.calls.map(([details]) => details.reason)).toEqual(["autoplay", "autoplay"])

    api().pause()
    await flush()
    api().play()
    await flush()
    expect(onPlayingChange.mock.calls.map(([details]) => details)).toEqual([
      { playing: false, reason: "script" },
      { playing: true, reason: "script" },
    ])
  })

  test("stopping the machine mid-countdown turns no more pages", async () => {
    const onPageChange = vi.fn()
    const { service } = setup({ onPageChange })
    await vi.advanceTimersByTimeAsync(600)
    service.stop()
    expect(vi.getTimerCount()).toBe(0)

    await vi.advanceTimersByTimeAsync(5000)
    expect(onPageChange).not.toHaveBeenCalled()
  })

  test("hovering holds the page and leaving finishes its delay", async () => {
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(600)
    pointerEnter(api)
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)

    pointerLeave(api)
    await flush()
    await vi.advanceTimersByTimeAsync(399)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("stays playing while hovered and reports no status change", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ onPlayingChange })
    pointerEnter(api)
    await flush()

    expect(api().isPlaying).toBe(true)
    expect(onPlayingChange).not.toHaveBeenCalled()

    pointerLeave(api)
    await flush()
    expect(onPlayingChange).not.toHaveBeenCalled()
  })

  test("brushing over the carousel still turns the page", async () => {
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(400)
    pointerEnter(api)
    await flush()
    pointerLeave(api)
    await flush()
    await vi.advanceTimersByTimeAsync(400)
    pointerEnter(api)
    await flush()
    pointerLeave(api)
    await flush()

    await vi.advanceTimersByTimeAsync(199)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("ignores touch", async () => {
    const { api } = setup()
    pointerEnter(api, "touch")
    await flush()

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
  })

  test("keeps rotating under the pointer with pauseOnHover off", async () => {
    const { api } = setup({ autoPlay: { delay: 1000, pauseOnHover: false } })
    pointerEnter(api)
    await flush()

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
  })

  test("pressing play with the pointer inside rotates until the pointer enters again", async () => {
    const { api } = setup()
    api().pause()
    await flush()
    pointerEnter(api)
    await flush()
    api().play()
    await flush()

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)

    pointerLeave(api)
    await flush()
    pointerEnter(api)
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(1)
  })

  test("pausing while hovered stops autoplay", async () => {
    const { api } = setup()
    pointerEnter(api)
    await flush()
    api().pause()
    await flush()
    expect(api().isPlaying).toBe(false)

    pointerLeave(api)
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)
    expect(api().isPlaying).toBe(false)
  })
})
