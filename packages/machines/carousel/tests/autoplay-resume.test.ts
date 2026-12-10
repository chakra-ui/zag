// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { connect } from "../src/carousel.connect"
import { machine } from "../src/carousel.machine"
import type { CarouselProps } from "../src/carousel.types"

// Keeps handler names as written (`onPointerEnter`), so tests can call them directly
const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<CarouselProps> = {}) {
  return startMachine({
    machine,
    connect: (service) => connect(service, normalizeProps),
    props: { id: "carousel", count: 3, autoPlay: { delay: 1000 }, ...props },
  })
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
    const { api, act } = setup()
    await vi.advanceTimersByTimeAsync(600)
    await act(() => api().pause())
    await vi.advanceTimersByTimeAsync(5000)
    await act(() => api().play())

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
    const { api, act } = setup()
    await vi.advanceTimersByTimeAsync(300)
    await act(() => api().pause())
    await act(() => api().play())
    await vi.advanceTimersByTimeAsync(300)
    await act(() => api().pause())
    await act(() => api().play())

    await vi.advanceTimersByTimeAsync(399)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("a page changed while paused starts a full countdown", async () => {
    const { api, act } = setup()
    await vi.advanceTimersByTimeAsync(600)
    await act(() => api().pause())
    await act(() => api().scrollTo(2))
    await act(() => api().play())

    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(0)
  })

  test("toggling the controlled playing prop resumes the same way", async () => {
    const { api, setProps } = setup({ playing: true })
    await vi.advanceTimersByTimeAsync(600)
    await setProps({ playing: false })
    await vi.advanceTimersByTimeAsync(5000)
    await setProps({ playing: true })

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
    const { api, act } = setup()
    await vi.advanceTimersByTimeAsync(600)
    await act(() => api().pause())
    await act(() => api().scrollTo(1))
    await act(() => api().scrollTo(0))
    await act(() => api().play())

    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("a hidden tab holds the page and showing it finishes its delay", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ onPlayingChange })
    await vi.advanceTimersByTimeAsync(700)
    await act(() => setVisibility("hidden"))
    expect(api().isPlaying).toBe(true)

    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)
    await act(() => setVisibility("visible"))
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
    const { api, act } = setup({ onPlayingChange, onPageChange })

    await vi.advanceTimersByTimeAsync(2000)
    expect(onPlayingChange).not.toHaveBeenCalled()
    expect(onPageChange.mock.calls.map(([details]) => details.reason)).toEqual(["autoplay", "autoplay"])

    await act(() => api().pause())
    await act(() => api().play())
    expect(onPlayingChange.mock.calls.map(([details]) => details)).toEqual([
      { playing: false, reason: "script" },
      { playing: true, reason: "script" },
    ])
  })

  test("stopping the machine mid-countdown turns no more pages", async () => {
    const onPageChange = vi.fn()
    const { stop } = setup({ onPageChange })
    await vi.advanceTimersByTimeAsync(600)
    stop()
    expect(vi.getTimerCount()).toBe(0)

    await vi.advanceTimersByTimeAsync(5000)
    expect(onPageChange).not.toHaveBeenCalled()
  })

  test("hovering holds the page and leaving finishes its delay", async () => {
    const { api, act } = setup()
    await vi.advanceTimersByTimeAsync(600)
    await act(() => pointerEnter(api))
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)

    await act(() => pointerLeave(api))
    await vi.advanceTimersByTimeAsync(399)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("stays playing while hovered and reports no status change", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ onPlayingChange })
    await act(() => pointerEnter(api))

    expect(api().isPlaying).toBe(true)
    expect(onPlayingChange).not.toHaveBeenCalled()

    await act(() => pointerLeave(api))
    expect(onPlayingChange).not.toHaveBeenCalled()
  })

  test("brushing over the carousel still turns the page", async () => {
    const { api, act } = setup()
    await vi.advanceTimersByTimeAsync(400)
    await act(() => pointerEnter(api))
    await act(() => pointerLeave(api))
    await vi.advanceTimersByTimeAsync(400)
    await act(() => pointerEnter(api))
    await act(() => pointerLeave(api))

    await vi.advanceTimersByTimeAsync(199)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("ignores touch", async () => {
    const { api, act } = setup()
    await act(() => pointerEnter(api, "touch"))

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
  })

  test("keeps rotating under the pointer with pauseOnHover off", async () => {
    const { api, act } = setup({ autoPlay: { delay: 1000, pauseOnHover: false } })
    await act(() => pointerEnter(api))

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
  })

  test("pressing play with the pointer inside rotates until the pointer enters again", async () => {
    const { api, act } = setup()
    await act(() => api().pause())
    await act(() => pointerEnter(api))
    await act(() => api().play())

    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)

    await act(() => pointerLeave(api))
    await act(() => pointerEnter(api))
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(1)
  })

  test("pausing while hovered stops autoplay", async () => {
    const { api, act } = setup()
    await act(() => pointerEnter(api))
    await act(() => api().pause())
    expect(api().isPlaying).toBe(false)

    await act(() => pointerLeave(api))
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)
    expect(api().isPlaying).toBe(false)
  })
})
