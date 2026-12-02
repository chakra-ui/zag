import { createScope } from "@zag-js/core"
import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { connect } from "../src"
import * as drawer from "../src"

const normalizeProps = createNormalizer((props) => props) as any

interface FakeServiceOptions {
  state: string
  tags?: string[]
  context?: Record<string, any>
  props?: Record<string, any>
}

// A minimal `Service` that only implements what `connect()` reads, letting each test place the
// machine in an exact state (idle-open, dragging, closing, ...) and inspect the props it produces.
function createFakeService({ state, tags = [], context = {}, props = {} }: FakeServiceOptions) {
  const scope = createScope({ id: "test", getRootNode: () => document })
  const resolvedProps: Record<string, any> = {
    modal: true,
    dir: "ltr",
    snapPoints: [1],
    swipeDirection: "down",
    ...props,
  }
  const ctx: Record<string, any> = {
    dragOffset: null,
    triggerValue: null,
    snapPoint: 1,
    contentSize: 640,
    swipeStrength: 1,
    resolvedActiveSnapPoint: { value: 1, height: 640, offset: 0 },
    nestedMetrics: { count: 0, height: 0, frontmostHeight: 0, open: false, swiping: false },
    rendered: { title: true, description: true },
    ...context,
  }
  return {
    state: {
      get: () => state,
      matches: (...values: string[]) => values.some((value) => value === state),
      hasTag: (tag: string) => (tag === "open" ? state === "open" || state === "swiping-open" : tags.includes(tag)),
    },
    context: { get: (key: string) => ctx[key], set() {}, initial: (key: string) => ctx[key], hash: String },
    prop: (key: string) => resolvedProps[key],
    scope,
    refs: { get: () => ({ contentPointerDown() {}, grabberPointerDown() {} }) },
    send() {},
    computed: (key: string) => ({ drawerId: "test", physicalSwipeDirection: "down" })[key],
    event: { current: () => ({ type: "" }), previous: () => ({ type: "" }) },
    getStatus: () => "Started",
  } as any
}

/**
 * `will-change` promotes the content and backdrop to their own composited layers. Keeping it on an
 * idle, fully settled drawer pins those layers forever, which wastes GPU memory and makes Chromium
 * skip the drawer content in full-page screenshots (#3719). It should only be present while the
 * drawer actually moves - during a swipe or an open/close animation - and be `auto` otherwise.
 */
describe("@zag-js/drawer will-change", () => {
  const contentStyle = (service: any) => connect(service, normalizeProps).getContentProps().style
  const backdropStyle = (service: any) => connect(service, normalizeProps).getBackdropProps().style

  test("is auto on the content and backdrop once an open drawer is idle", () => {
    const api = connect(createFakeService({ state: "open" }), normalizeProps)

    expect(api.getContentProps().style).toHaveProperty("willChange", "auto")
    expect(api.getBackdropProps().style).toHaveProperty("willChange", "auto")
  })

  test("is auto on the content and backdrop while the drawer is closing", () => {
    const api = connect(createFakeService({ state: "closing" }), normalizeProps)

    expect(api.getContentProps().style).toHaveProperty("willChange", "auto")
    expect(api.getBackdropProps().style).toHaveProperty("willChange", "auto")
  })

  test("is auto on the content and backdrop while the drawer is closed", () => {
    const api = connect(createFakeService({ state: "closed", tags: ["closed"] }), normalizeProps)

    expect(api.getContentProps().style).toHaveProperty("willChange", "auto")
    expect(api.getBackdropProps().style).toHaveProperty("willChange", "auto")
  })

  test("is promoted on the content and backdrop while the drawer is dragged", () => {
    const service = createFakeService({ state: "open", context: { dragOffset: 40 } })

    expect(contentStyle(service)).toHaveProperty("willChange", "transform")
    expect(backdropStyle(service)).toHaveProperty("willChange", "opacity")
  })

  test("is promoted on the content and backdrop while the drawer is swiped open", () => {
    const service = createFakeService({ state: "swiping-open", context: { dragOffset: 40 } })

    expect(contentStyle(service)).toHaveProperty("willChange", "transform")
    expect(backdropStyle(service)).toHaveProperty("willChange", "opacity")
  })

  test("keeps the swipe-driven translation custom properties intact", () => {
    const idle = contentStyle(createFakeService({ state: "open" }))
    const dragged = contentStyle(createFakeService({ state: "open", context: { dragOffset: 40 } }))

    expect(idle["--drawer-translate-y"]).toBe("0px")
    expect(dragged["--drawer-translate-y"]).toBe("40px")
    expect(dragged.transitionDuration).toBe("0s")
    expect(drawer.machine).toBeDefined()
  })
})
