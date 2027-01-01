import type { AutoUpdateOptions, Middleware, MiddlewareState, Placement } from "@floating-ui/dom"
import { arrow, autoUpdate, computePosition, flip, hide, limitShift, offset, shift, size } from "@floating-ui/dom"
import { getWindow, isHTMLElement, raf } from "@zag-js/dom-query"
import { noop } from "@zag-js/utils/functions"
import { isNull } from "@zag-js/utils/guard"
import { compact } from "@zag-js/utils/object"
import { getAnchorElement } from "./get-anchor"
import { createTransformOriginMiddleware, rectMiddleware, shiftArrowMiddleware, type IsStale } from "./middleware"
import { getPlacementDetails } from "./placement"
import type { MaybeElement, MaybeFn, MaybeRectElement, PlacementSession, PositioningOptions } from "./types"

const defaultOptions: PositioningOptions = {
  strategy: "absolute",
  placement: "bottom",
  listeners: true,
  restoreStyles: false,
  applyStyles: true,
  gutter: 8,
  flip: true,
  slide: true,
  overlap: false,
  sameWidth: false,
  fitViewport: false,
  overflowPadding: 8,
  arrowPadding: 4,
}

type NonNullable<T> = T extends null | undefined ? never : T
type RequiredBy<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> }

interface Options extends RequiredBy<
  PositioningOptions,
  | "strategy"
  | "placement"
  | "listeners"
  | "gutter"
  | "flip"
  | "slide"
  | "overlap"
  | "sameWidth"
  | "fitViewport"
  | "overflowPadding"
  | "arrowPadding"
> {}

function roundByDpr(win: Window, value: number) {
  const dpr = win.devicePixelRatio || 1
  return Math.round(value * dpr) / dpr
}

function isApproximatelyEqual(a: number | undefined, b: number): boolean {
  return a != null && Math.abs(a - b) < 0.5
}

function resolveBoundaryOption(boundary: Options["boundary"]) {
  if (typeof boundary === "function") return boundary()
  if (boundary === "clipping-ancestors") return "clippingAncestors"
  return boundary
}

function getArrowMiddleware(arrowElement: HTMLElement | null, opts: Options) {
  // without an arrow it would still nudge aligned placements off a small anchor
  if (!arrowElement) return
  return arrow({ element: arrowElement, padding: opts.arrowPadding })
}

function getOffsetMiddleware(arrowElement: HTMLElement | null, opts: Options) {
  if (isNull(opts.offset ?? opts.gutter)) return
  return offset(({ placement }) => {
    const arrowOffset = (arrowElement?.clientHeight || 0) / 2

    const gutter = opts.offset?.mainAxis ?? opts.gutter
    const mainAxis = typeof gutter === "number" ? gutter + arrowOffset : (gutter ?? arrowOffset)

    const { hasAlign } = getPlacementDetails(placement)
    const shift = !hasAlign ? opts.shift : undefined
    const crossAxis = opts.offset?.crossAxis ?? shift

    return compact({
      crossAxis: crossAxis as number,
      mainAxis: mainAxis,
      alignmentAxis: opts.shift as number,
    })
  })
}

function getFlipMiddleware(opts: Options) {
  if (!opts.flip) return
  return flip(() => {
    const boundary = resolveBoundaryOption(opts.boundary)
    return {
      ...(boundary ? { boundary } : undefined),
      padding: opts.overflowPadding,
      fallbackPlacements: (opts.flip === true ? undefined : opts.flip) as Placement[],
    }
  })
}

function getShiftMiddleware(opts: Options) {
  if (!opts.slide && !opts.overlap) return
  return shift(() => {
    const boundary = resolveBoundaryOption(opts.boundary)
    return {
      ...(boundary ? { boundary } : undefined),
      mainAxis: opts.slide,
      crossAxis: opts.overlap,
      padding: opts.overflowPadding,
      limiter: limitShift(),
    }
  })
}

function getSizeMiddleware(opts: Options, isStale: IsStale) {
  // Skip when explicitly disabled, unless sameWidth or fitViewport require it
  if (opts.sizeMiddleware === false && !opts.sameWidth && !opts.fitViewport) return

  let lastReferenceWidth: number | undefined
  let lastReferenceHeight: number | undefined
  let lastAvailableWidth: number | undefined
  let lastAvailableHeight: number | undefined

  return size(() => {
    const boundary = resolveBoundaryOption(opts.boundary)
    return {
      padding: opts.overflowPadding,
      ...(boundary ? { boundary } : undefined),
      apply(state) {
        if (isStale(state)) return
        const { elements, rects } = state
        let { availableHeight, availableWidth } = state
        const floating = elements.floating

        const referenceWidth = Math.round(rects.reference.width)
        const referenceHeight = Math.round(rects.reference.height)
        availableWidth = Math.floor(availableWidth)
        availableHeight = Math.floor(availableHeight)

        if (!isApproximatelyEqual(lastReferenceWidth, referenceWidth)) {
          floating.style.setProperty("--reference-width", `${referenceWidth}px`)
          lastReferenceWidth = referenceWidth
        }
        if (!isApproximatelyEqual(lastReferenceHeight, referenceHeight)) {
          floating.style.setProperty("--reference-height", `${referenceHeight}px`)
          lastReferenceHeight = referenceHeight
        }
        if (!isApproximatelyEqual(lastAvailableWidth, availableWidth)) {
          floating.style.setProperty("--available-width", `${availableWidth}px`)
          lastAvailableWidth = availableWidth
        }
        if (!isApproximatelyEqual(lastAvailableHeight, availableHeight)) {
          floating.style.setProperty("--available-height", `${availableHeight}px`)
          lastAvailableHeight = availableHeight
        }
      },
    }
  })
}

function hideWhenDetachedMiddleware(opts: Options) {
  if (!opts.hideWhenDetached) return
  return hide(() => ({
    strategy: "referenceHidden",
    boundary: resolveBoundaryOption(opts.boundary) ?? "clippingAncestors",
  }))
}

function getAutoUpdateOptions(opts?: boolean | AutoUpdateOptions): AutoUpdateOptions {
  if (!opts) return {}
  if (opts === true) {
    return { ancestorResize: true, ancestorScroll: true, elementResize: true, layoutShift: true }
  }
  return opts
}

const floatingStyleProps = [
  "transform",
  "visibility",
  "pointer-events",
  "--x",
  "--y",
  "--reference-width",
  "--reference-height",
  "--available-width",
  "--available-height",
  "--transform-origin",
]

const arrowStyleProps = ["top", "right", "bottom", "left"]

function createStyleCleanup(el: HTMLElement | null, props: string[]) {
  if (!el) return noop

  const prev = new Map(props.map((prop) => [prop, el.style.getPropertyValue(prop)]))

  return () => {
    prev.forEach((value, prop) => {
      if (value) el.style.setProperty(prop, value)
      else el.style.removeProperty(prop)
    })

    if (el.style.length === 0) {
      el.removeAttribute("style")
    }
  }
}

function anchorIdentity(anchor: MaybeRectElement | null | undefined): unknown {
  if (anchor == null) return null
  if (isHTMLElement(anchor)) return anchor
  if (typeof anchor === "object" && anchor && "contextElement" in anchor && anchor.contextElement) {
    return anchor.contextElement as HTMLElement
  }
  return anchor
}

function getPlacementImpl(
  referenceOrVirtual: MaybeFn<MaybeRectElement>,
  floatingOrVirtual: MaybeFn<MaybeElement>,
  opts: PositioningOptions = {},
) {
  const resolveFloating = () => {
    const raw = typeof floatingOrVirtual === "function" ? floatingOrVirtual() : floatingOrVirtual
    return raw ?? null
  }

  const resolveAnchor = () => {
    const raw = typeof referenceOrVirtual === "function" ? referenceOrVirtual() : referenceOrVirtual
    return opts.getAnchorElement?.() ?? raw
  }

  const resolveReference = () => {
    const anchor = resolveAnchor()
    if (!anchor && !opts.getAnchorRect) return null
    return getAnchorElement(anchor, opts.getAnchorRect)
  }

  const options = Object.assign({}, defaultOptions, opts) as Options

  /* -----------------------------------------------------------------------------
   * The middleware stack (rebuilt when the floating element is a new node)
   * -----------------------------------------------------------------------------*/

  let middleware: (Middleware | undefined)[] = []
  let cachedMiddlewareFloating: HTMLElement | null = null
  let cachedArrowEl: HTMLElement | null = null
  let restoreFloatingStyles: VoidFunction | undefined
  let restoreArrowStyles: VoidFunction | undefined

  // A newer computation or teardown makes an older one stale: it must not write to the elements
  let currentRequest = 0
  let disposed = false
  const isStale: IsStale = (state: MiddlewareState) => disposed || state.middlewareData.request?.id !== currentRequest

  function rebuildMiddlewareForFloating(floating: HTMLElement, arrowEl: HTMLElement | null) {
    restoreFloatingStyles?.()
    restoreArrowStyles?.()

    cachedMiddlewareFloating = floating
    cachedArrowEl = arrowEl
    restoreFloatingStyles = options.restoreStyles ? createStyleCleanup(floating, floatingStyleProps) : undefined
    restoreArrowStyles = options.restoreStyles ? createStyleCleanup(arrowEl, arrowStyleProps) : undefined

    middleware = [
      ...(options.middleware ?? []),
      getOffsetMiddleware(arrowEl, options),
      getFlipMiddleware(options),
      getShiftMiddleware(options),
      getArrowMiddleware(arrowEl, options),
      shiftArrowMiddleware(arrowEl, isStale),
      createTransformOriginMiddleware(
        { gutter: options.gutter, offset: options.offset, overlap: options.overlap },
        arrowEl,
        isStale,
      ),
      getSizeMiddleware(options, isStale),
      hideWhenDetachedMiddleware(options),
      rectMiddleware,
    ]
  }

  /* -----------------------------------------------------------------------------
   * The actual positioning function
   * -----------------------------------------------------------------------------*/

  const { placement, strategy, onComplete, onPositioned } = options

  let lastX: number | undefined
  let lastY: number | undefined

  let lastAnchorForObserve: MaybeRectElement | null | undefined = undefined
  let lastFloatingForObserve: MaybeElement | undefined = undefined
  let cancelAutoUpdate: VoidFunction = noop
  const autoUpdateOptions = getAutoUpdateOptions(options.listeners)

  function syncAutoUpdateObservers() {
    if (!options.listeners) return
    const anchor = resolveAnchor()
    const reference = resolveReference()
    const floating = resolveFloating()
    if (!reference || !floating) return

    const anchorChanged = anchorIdentity(anchor) !== anchorIdentity(lastAnchorForObserve)
    const floatingChanged = floating !== lastFloatingForObserve
    if (anchorChanged || floatingChanged) {
      cancelAutoUpdate()
      lastAnchorForObserve = anchor
      lastFloatingForObserve = floating
      cancelAutoUpdate = autoUpdate(reference, floating, runUpdate, autoUpdateOptions)
    }
  }

  async function updatePosition() {
    if (disposed) return
    const request = ++currentRequest
    syncAutoUpdateObservers()

    const floating = resolveFloating()
    if (!floating) return

    const arrowEl = options.getArrowElement?.() ?? null
    if (floating !== cachedMiddlewareFloating || arrowEl !== cachedArrowEl) {
      rebuildMiddlewareForFloating(floating, arrowEl)
    }

    const reference = resolveReference()
    if (!reference) return

    const pos = await computePosition(reference, floating, {
      placement,
      middleware: [{ name: "request", fn: () => ({ data: { id: request } }) }, ...middleware],
      strategy,
    })

    if (disposed || request !== currentRequest) return

    const win = getWindow(floating)
    const x = roundByDpr(win, pos.x)
    const y = roundByDpr(win, pos.y)
    onComplete?.({ ...pos, x, y })

    // onComplete can clean up the session or start a newer computation
    if (disposed || request !== currentRequest) return
    if (options.applyStyles === false) return

    if (!isApproximatelyEqual(lastX, x)) {
      floating.style.setProperty("--x", `${x}px`)
      lastX = x
    }
    if (!isApproximatelyEqual(lastY, y)) {
      floating.style.setProperty("--y", `${y}px`)
      lastY = y
    }

    if (options.hideWhenDetached) {
      const isHidden = pos.middlewareData.hide?.referenceHidden
      if (isHidden) {
        floating.style.setProperty("visibility", "hidden")
        floating.style.setProperty("pointer-events", "none")
      } else {
        floating.style.removeProperty("visibility")
        floating.style.removeProperty("pointer-events")
      }
    }
  }

  async function runUpdate() {
    if (disposed) return
    if (opts.updatePosition) {
      await opts.updatePosition({ updatePosition, floatingElement: resolveFloating() })
      // cleanup already reported placed: false
      if (disposed) return
      onPositioned?.({ placed: true })
    } else {
      await updatePosition()
    }
  }

  runUpdate()

  const cleanup = () => {
    if (disposed) return
    disposed = true
    cancelAutoUpdate()
    restoreArrowStyles?.()
    restoreFloatingStyles?.()
    onPositioned?.({ placed: false })
  }

  return Object.assign(cleanup, { update: runUpdate })
}

function getElement(elementOrFn: MaybeFn<MaybeRectElement>) {
  const element = typeof elementOrFn === "function" ? elementOrFn() : elementOrFn
  return isHTMLElement(element) ? element : null
}

export interface GetPlacementOptions extends PositioningOptions {
  defer?: boolean | undefined
  win?: Window | undefined
}

export function getPlacement(
  referenceOrFn: MaybeFn<MaybeRectElement>,
  floatingOrFn: MaybeFn<MaybeElement>,
  opts: GetPlacementOptions = {},
) {
  const { defer, win, ...options } = opts
  const getWin = () => win ?? getWindow(getElement(floatingOrFn) ?? getElement(referenceOrFn))
  const func = defer ? (fn: VoidFunction) => raf(fn, getWin()) : (v: any) => v()
  const cleanups: (VoidFunction | undefined)[] = []
  let session: ReturnType<typeof getPlacementImpl> | undefined
  cleanups.push(
    func(() => {
      session = getPlacementImpl(referenceOrFn, floatingOrFn, options)
      cleanups.push(session)
    }),
  )
  const cleanup = () => {
    cleanups.forEach((fn) => fn?.())
  }
  // before a deferred session starts, its first update is still to come
  const update = async () => {
    await session?.update()
  }
  return Object.assign(cleanup, { update }) as PlacementSession
}
