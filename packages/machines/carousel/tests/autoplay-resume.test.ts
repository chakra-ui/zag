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
  const service = new VanillaMachine(machine, { id: "carousel", slideCount: 3, autoplay: { delay: 1000 }, ...props })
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
    service.updateProps({ autoplay: false })
    await flush()
    await vi.advanceTimersByTimeAsync(5000)
    service.updateProps({ autoplay: { delay: 1000 } })
    await flush()

    await vi.advanceTimersByTimeAsync(399)
    expect(api().page).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(api().page).toBe(1)
  })
})
