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

  test("toggling the autoplay prop resumes the same way", async () => {
    const { api, service } = setup()
    await vi.advanceTimersByTimeAsync(600)
    service.updateProps({ id: "carousel", count: 3, autoPlay: false })
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    service.updateProps({ id: "carousel", count: 3, autoPlay: { delay: 1000 } })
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

  test("a hidden tab keeps the page's elapsed time for when autoplay resumes", async () => {
    const { api } = setup()
    await vi.advanceTimersByTimeAsync(700)
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden")
    document.dispatchEvent(new Event("visibilitychange"))
    await flush()
    expect(api().isPlaying).toBe(false)

    await vi.advanceTimersByTimeAsync(5000)
    api().play()
    await flush()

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

  test("reports start and stop once, not on every page", async () => {
    const onAutoplayStatusChange = vi.fn()
    const { api } = setup({ onAutoplayStatusChange })

    await vi.advanceTimersByTimeAsync(2000)
    expect(onAutoplayStatusChange.mock.calls.map(([details]) => details.type)).toEqual(["autoplay", "autoplay"])

    api().pause()
    await flush()
    api().play()
    await flush()
    expect(onAutoplayStatusChange.mock.calls.map(([details]) => details.type)).toEqual([
      "autoplay",
      "autoplay",
      "autoplay.stop",
      "autoplay.start",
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
})
