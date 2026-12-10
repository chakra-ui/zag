// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/carousel.connect"
import { machine } from "../src/carousel.machine"
import type { CarouselProps } from "../src/carousel.types"

const normalizeProps = createNormalizer((props) => props) as any

const flush = () => Promise.resolve()

const baseProps = { id: "carousel", count: 3, autoPlay: { delay: 1000 } }

function setup(props: Partial<CarouselProps> = {}) {
  const service = new VanillaMachine(machine, { ...baseProps, ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, service }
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
    const { api } = setup({ defaultPlaying: false })
    expect(api().isPlaying).toBe(false)

    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)

    api().play()
    await flush()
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
    const { api } = setup({ onPlayingChange })

    api().getAutoplayTriggerProps().onClick({ defaultPrevented: false })
    await flush()
    api().getAutoplayTriggerProps().onClick({ defaultPrevented: false })
    await flush()

    expect(onPlayingChange.mock.calls.map(([details]) => details)).toEqual([
      { playing: false, reason: "toggle" },
      { playing: true, reason: "toggle" },
    ])
  })

  test("reports paging as interaction and stops", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ onPlayingChange })

    api().scrollNext()
    await flush()

    expect(api().isPlaying).toBe(false)
    expect(api().page).toBe(1)
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
  })

  test("reports picking a page as interaction", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ onPlayingChange })

    api().scrollTo(2)
    await flush()

    expect(api().page).toBe(2)
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
  })

  test("stops when keyboard focus moves into the slides", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ onPlayingChange })

    focusSlides(api)
    await flush()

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
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(400)
    api().getRootProps().onPointerEnter({ pointerType: "mouse" })
    await flush()
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden")
    document.dispatchEvent(new Event("visibilitychange"))
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)

    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible")
    document.dispatchEvent(new Event("visibilitychange"))
    await flush()

    await vi.advanceTimersByTimeAsync(599)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })

  test("controlled: a stop request only reports, until playing changes", async () => {
    const onPlayingChange = vi.fn()
    const { api, service } = setup({ playing: true, onPlayingChange })

    api().pause()
    await flush()

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "script" })
    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)

    service.updateProps({ ...baseProps, playing: false, onPlayingChange })
    await flush()
    expect(api().isPlaying).toBe(false)
    expect(onPlayingChange).toHaveBeenCalledTimes(1)
  })

  test("controlled: a start request only reports, until playing changes", async () => {
    const onPlayingChange = vi.fn()
    const { api, service } = setup({ playing: false, onPlayingChange })

    api().play()
    await flush()

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: true, reason: "script" })
    expect(api().isPlaying).toBe(false)

    service.updateProps({ ...baseProps, playing: true, onPlayingChange })
    await flush()
    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
    expect(onPlayingChange).toHaveBeenCalledTimes(1)
  })

  test("controlled: paging reports a stop and gives the new page a full delay", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ playing: true, onPlayingChange })
    await vi.advanceTimersByTimeAsync(600)

    api().scrollTo(2)
    await flush()

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(999)
    expect(api().page).toBe(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(0)
  })

  test("controlled: focus reports a stop and keeps rotating", async () => {
    const onPlayingChange = vi.fn()
    const { api } = setup({ playing: true, onPlayingChange })

    focusSlides(api)
    await flush()

    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "focus" })
    expect(api().isPlaying).toBe(true)
  })

  test("doesn't start from defaultPlaying when the user prefers reduced motion", async () => {
    preferReducedMotion(true)
    const onPlayingChange = vi.fn()
    const { api } = setup({ onPlayingChange })
    await flush()

    expect(api().isPlaying).toBe(false)
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "reduced-motion" })
    await vi.advanceTimersByTimeAsync(5000)
    expect(api().page).toBe(0)
  })

  test("the autoplay trigger still starts it with reduced motion", async () => {
    preferReducedMotion(true)
    const { api } = setup()
    await flush()

    api().getAutoplayTriggerProps().onClick({ defaultPrevented: false })
    await flush()

    expect(api().isPlaying).toBe(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(api().page).toBe(1)
  })

  test("controlled playing ignores reduced motion", async () => {
    preferReducedMotion(true)
    const { api } = setup({ playing: true })
    await flush()

    expect(api().isPlaying).toBe(true)
  })

  test("rotates normally when the user doesn't prefer reduced motion", async () => {
    preferReducedMotion(false)
    const { api } = setup()
    await flush()

    expect(api().isPlaying).toBe(true)
  })

  test("controlled: returns to autoplay after a drag while playing stays true", async () => {
    const onPlayingChange = vi.fn()
    const { api, service } = setup({ playing: true, onPlayingChange })

    service.send({ type: "DRAGGING.START", point: { x: 0, y: 0 } })
    await flush()
    expect(onPlayingChange).toHaveBeenCalledWith({ playing: false, reason: "interaction" })
    service.send({ type: "DRAGGING.END" })
    await flush()
    service.send({ type: "SCROLL.END" })
    await flush()

    expect(service.service.state.get()).toBe("autoplay.running")
    expect(api().isPlaying).toBe(true)
  })

  test("uncontrolled: a drag stops autoplay for good", async () => {
    const { api, service } = setup()

    service.send({ type: "DRAGGING.START", point: { x: 0, y: 0 } })
    await flush()
    service.send({ type: "DRAGGING.END" })
    await flush()
    service.send({ type: "SCROLL.END" })
    await flush()

    expect(api().isPlaying).toBe(false)
  })
})
