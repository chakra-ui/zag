import type { Middleware, MiddlewareState } from "@floating-ui/dom"
import type { PlacementSide } from "./types"

/* -----------------------------------------------------------------------------
 * Shared middleware utils
 * -----------------------------------------------------------------------------*/

/** Whether a newer computation, or teardown, has replaced the one this state belongs to */
export type IsStale = (state: MiddlewareState) => boolean

const toVar = (value: string) => ({ variable: value, reference: `var(${value})` })

export const cssVars = {
  arrowSize: toVar("--arrow-size"),
  arrowSizeHalf: toVar("--arrow-size-half"),
  arrowBg: toVar("--arrow-background"),
  transformOrigin: toVar("--transform-origin"),
  arrowOffset: toVar("--arrow-offset"),
}

/* -----------------------------------------------------------------------------
 * Transform Origin Middleware
 * -----------------------------------------------------------------------------*/

/* -----------------------------------------------------------------------------
 * Transform Origin with overlap handling
 * -----------------------------------------------------------------------------*/

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max)

const getSideAxis = (side: PlacementSide) => (side === "top" || side === "bottom" ? "y" : "x")

export function createTransformOriginMiddleware(
  opts: {
    gutter?: number | undefined
    offset?: { mainAxis?: number | undefined } | undefined
    overlap?: boolean | undefined
  },
  arrowEl: HTMLElement | null,
  isStale?: IsStale,
): Middleware {
  return {
    name: "transformOrigin",
    fn(state) {
      const { elements, middlewareData, placement, rects, x, y } = state

      const side = placement.split("-")[0] as PlacementSide
      const axis = getSideAxis(side)

      const arrowX = middlewareData.arrow?.x
      const arrowY = middlewareData.arrow?.y
      const arrowWidth = arrowEl?.clientWidth || 0
      const arrowHeight = arrowEl?.clientHeight || 0

      // without an arrow, point at the anchor's center, kept within the floating element
      const anchorX = clamp(rects.reference.x + rects.reference.width / 2 - x, rects.floating.width)
      const anchorY = clamp(rects.reference.y + rects.reference.height / 2 - y, rects.floating.height)
      const transformX = arrowX != null ? arrowX + arrowWidth / 2 : anchorX
      const transformY = arrowY != null ? arrowY + arrowHeight / 2 : anchorY

      const shiftY = Math.abs(middlewareData.shift?.y || 0)
      const halfAnchorHeight = rects.reference.height / 2

      const arrowOffset = arrowHeight / 2
      const gutter = opts.offset?.mainAxis ?? opts.gutter
      const sideOffsetValue = typeof gutter === "number" ? gutter + arrowOffset : (gutter ?? arrowOffset)

      const isOverlappingAnchor = shiftY > sideOffsetValue

      const adjacentTransformOrigin = (
        {
          top: `${transformX}px calc(100% + ${sideOffsetValue}px)`,
          bottom: `${transformX}px ${-sideOffsetValue}px`,
          left: `calc(100% + ${sideOffsetValue}px) ${transformY}px`,
          right: `${-sideOffsetValue}px ${transformY}px`,
        } as const
      )[side]
      const overlapTransformOrigin = `${transformX}px ${rects.reference.y + halfAnchorHeight - y}px`

      const useOverlap = Boolean(opts.overlap) && axis === "y" && isOverlappingAnchor

      if (!isStale?.(state)) {
        elements.floating.style.setProperty(
          cssVars.transformOrigin.variable,
          useOverlap ? overlapTransformOrigin : adjacentTransformOrigin,
        )
      }

      return {
        data: {
          transformOrigin: useOverlap ? overlapTransformOrigin : adjacentTransformOrigin,
        },
      }
    },
  }
}

/* -----------------------------------------------------------------------------
 * Rect Middleware (to expose the rect data)
 * -----------------------------------------------------------------------------*/

export const rectMiddleware: Middleware = {
  name: "rects",
  fn({ rects }) {
    return {
      data: rects,
    }
  },
}

/* -----------------------------------------------------------------------------
 * Arrow Middleware
 * -----------------------------------------------------------------------------*/

export const shiftArrowMiddleware = (arrowEl: HTMLElement | null, isStale?: IsStale): Middleware | undefined => {
  if (!arrowEl) return
  return {
    name: "shiftArrow",
    fn(state) {
      const { placement, middlewareData } = state
      if (!middlewareData.arrow || isStale?.(state)) return {}
      const { x, y } = middlewareData.arrow
      const dir = placement.split("-")[0] as PlacementSide

      // every side is written, so a flip doesn't leave the previous side's offset behind
      Object.assign(arrowEl.style, {
        left: x != null ? `${x}px` : "",
        top: y != null ? `${y}px` : "",
        right: "",
        bottom: "",
        [dir]: `calc(100% + ${cssVars.arrowOffset.reference})`,
      })

      return {}
    },
  }
}
