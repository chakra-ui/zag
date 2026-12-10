// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { connect } from "../src/carousel.connect"
import { machine } from "../src/carousel.machine"
import type { CarouselProps } from "../src/carousel.types"

// Keeps handler names as written (`onClick`), so tests can call them directly
const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<CarouselProps> = {}) {
  return startMachine({
    machine,
    connect: (service) => connect(service, normalizeProps),
    props: { id: "carousel", count: 3, autoPlay: { delay: 1000 }, ...props },
  })
}

function focusSlides(api: () => ReturnType<typeof connect>) {
  const el = document.createElement("div")
  api().getItemGroupProps().onFocus({ currentTarget: el, target: el })
}

function preferReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches, media: query }))
}

describe("@zag-js/carousel playing", () => {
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

  test("starts playing when autoPlay is set", () => {
    const { api } = setup()
    expect(api().isPlaying).toBe(true)
  })

  test("doesn't start when defaultPlaying is false, and play uses the autoPlay delay", async () => {
    const { api, act } = setup({ defaultPlaying: false })
    expect(api().isPlaying).toBe(false)

    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)

    await act(() => api().play())
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
  })

  test("defaultPlaying without autoPlay rotates with the default delay and loops", async () => {
    const { api } = setup({ autoPlay: undefined, defaultPlaying: true })
    expect(api().isPlaying).toBe(true)

    await vi.advanceTimersByTimeAsync(3999)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
    await vi.advanceTimersByTimeAsync(8000)
    expect(api().page).toBe(0)
  })

  test("reports the autoplay trigger as toggle", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ onPlayingChange })

    await act(() => api().getAutoplayTriggerProps().onClick({ defaultPrevented: false }))
    await act(() => api().getAutoplayTriggerProps().onClick({ defaultPrevented: false }))

    expect(onPlayingChange.mock.calls.map(([details]) => details)).toEqual([
      { playing: false, reason: "toggle" },
      { playing: true, reason: "toggle" },
    ])
  })

  test("reports paging as interaction and stops", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ onPlayingChange })

    await act(() => api().scrollNext())

    expect(api().isPlaying).toBe(false)
    expect(api().page).toBe(1)
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
  })

  test("reports picking a page as interaction", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ onPlayingChange })

    await act(() => api().scrollTo(2))

    expect(api().page).toBe(2)
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
  })

  test("stops when keyboard focus moves into the slides", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ onPlayingChange })

    await act(() => focusSlides(api))

    expect(api().isPlaying).toBe(false)
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "focus" })

    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)
  })

  test("reports reaching the last page without loop as end", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ loop: false, onPlayingChange })

    await vi.advanceTimersByTimeAsync(3000)

    expect(api().page).toBe(2)
    expect(api().isPlaying).toBe(false)
    expect(onPlayingChange.mock.calls.map(([details]) => details)).toEqual([{ playing: false, reason: "end" }])
  })

  test("a hidden tab while hovered resumes when shown", async () => {
    const { api, act } = setup()
    await vi.advanceTimersByTimeAsync(400)
    await act(() => api().getRootProps().onPointerEnter({ pointerType: "mouse" }))
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden")
    await act(() => document.dispatchEvent(new Event("visibilitychange")))
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)

    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible")
    await act(() => document.dispatchEvent(new Event("visibilitychange")))

    await vi.advanceTimersByTimeAsync(599)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("controlled: a stop request only reports, until playing changes", async () => {
    const onPlayingChange = vi.fn()
    const { api, act, setProps } = setup({ playing: true, onPlayingChange })

    await act(() => api().pause())

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "script" })
    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)

    await setProps({ playing: false })
    expect(api().isPlaying).toBe(false)
    expect(onPlayingChange).toHaveBeenCalledTimes(1)
  })

  test("controlled: a start request only reports, until playing changes", async () => {
    const onPlayingChange = vi.fn()
    const { api, act, setProps } = setup({ playing: false, onPlayingChange })

    await act(() => api().play())

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: true, reason: "script" })
    expect(api().isPlaying).toBe(false)

    await setProps({ playing: true })
    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
    expect(onPlayingChange).toHaveBeenCalledTimes(1)
  })

  test("controlled: paging reports a stop and gives the new page a full delay", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ playing: true, onPlayingChange })
    await vi.advanceTimersByTimeAsync(600)

    await act(() => api().scrollTo(2))

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(0)
  })

  test("controlled: focus reports a stop and keeps rotating", async () => {
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ playing: true, onPlayingChange })

    await act(() => focusSlides(api))

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "focus" })
    expect(api().isPlaying).toBe(true)
  })

  test("doesn't start from defaultPlaying when the user prefers reduced motion", async () => {
    preferReducedMotion(true)
    const onPlayingChange = vi.fn()
    const { api, act } = setup({ onPlayingChange })
    await act(() => {})

    expect(api().isPlaying).toBe(false)
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "reduced-motion" })
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)
  })

  test("the autoplay trigger still starts it with reduced motion", async () => {
    preferReducedMotion(true)
    const { api, act } = setup()
    await act(() => {})

    await act(() => api().getAutoplayTriggerProps().onClick({ defaultPrevented: false }))

    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
  })

  test("controlled playing ignores reduced motion", async () => {
    preferReducedMotion(true)
    const { api, act } = setup({ playing: true })
    await act(() => {})

    expect(api().isPlaying).toBe(true)
  })

  test("rotates normally when the user doesn't prefer reduced motion", async () => {
    preferReducedMotion(false)
    const { api, act } = setup()
    await act(() => {})

    expect(api().isPlaying).toBe(true)
  })

  test("controlled: returns to autoplay after a drag while playing stays true", async () => {
    const onPlayingChange = vi.fn()
    const { api, send, service } = setup({ playing: true, onPlayingChange })

    await send({ type: "DRAGGING.START", point: { x: 0, y: 0 } })
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
    await send({ type: "DRAGGING.END" })
    await send({ type: "SCROLL.END" })

    expect(service.service.state.get()).toBe("autoplay.running")
    expect(api().isPlaying).toBe(true)
  })

  test("uncontrolled: a drag stops autoplay for good", async () => {
    const { api, send } = setup()

    await send({ type: "DRAGGING.START", point: { x: 0, y: 0 } })
    await send({ type: "DRAGGING.END" })
    await send({ type: "SCROLL.END" })

    expect(api().isPlaying).toBe(false)
  })
})
