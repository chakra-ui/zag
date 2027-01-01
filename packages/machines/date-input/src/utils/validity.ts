import type { Params } from "@zag-js/core"
import * as dom from "../date-input.dom"
import type { DateInputSchema, DateSegment, SegmentType, SelectionMode } from "../date-input.types"
import type { IncompleteDate } from "./incomplete-date"

/** A segment is focusable (gets a spinbutton role + tab stop) when it's not a layout literal. */
export const isFocusableSegment = (segment: DateSegment): boolean => segment.type !== "literal"

export function getGroupCount(selectionMode: SelectionMode): number {
  return selectionMode === "range" ? 2 : 1
}

// ---------------------------------------------------------------------------
// Active segment helpers
// ---------------------------------------------------------------------------

/**
 * Returns the cumulative segment count for all groups before `index`.
 * Used to convert between global (DOM) and local (per-group) segment indices.
 */
export function getGroupOffset(allSegments: unknown[][], index: number) {
  return allSegments.slice(0, index).reduce<number>((acc, segs) => acc + (segs as unknown[]).length, 0)
}

/**
 * Resolves the active segment context: all segment groups, the current group,
 * the global-to-local offset, and the local index within the group.
 */
export function resolveActiveSegment(ctx: Params<DateInputSchema>) {
  const { context, computed } = ctx
  const index = context.get("activeIndex")
  const activeSegmentIndex = context.get("activeSegmentIndex")
  const allSegments = computed("segments")
  const offset = getGroupOffset(allSegments, index)
  return { allSegments, segments: allSegments[index], offset, localIndex: activeSegmentIndex - offset }
}

export function getActiveSegment(ctx: Params<DateInputSchema>) {
  const { allSegments, localIndex } = resolveActiveSegment(ctx)
  const index = ctx.context.get("activeIndex")
  return allSegments[index]?.[localIndex]
}

// These values render synchronously on every set, so skip the ones that change nothing
function setIfChanged<K extends "activeIndex" | "activeSegmentIndex" | "enteredKeys">(
  ctx: Params<DateInputSchema>,
  key: K,
  value: DateInputSchema["context"][K],
) {
  if (ctx.context.get(key) !== value) ctx.context.set(key, value)
}

export function setEnteredKeys(ctx: Params<DateInputSchema>, keys: string) {
  setIfChanged(ctx, "enteredKeys", keys)
}

/** Indexes shift when the era comes or goes. */
export function syncActiveSegmentIndex(ctx: Params<DateInputSchema>) {
  const { context, computed } = ctx
  const index = context.get("activeIndex")
  const type = context.get("activeSegmentType")
  if (type == null) return
  const allSegments = computed("segments")
  const localIndex = allSegments[index]?.findIndex((segment) => segment.type === type) ?? -1
  if (localIndex === -1) return
  setIfChanged(ctx, "activeSegmentIndex", getGroupOffset(allSegments, index) + localIndex)
}

export function setActiveSegment(ctx: Params<DateInputSchema>, index: number, type: SegmentType) {
  const { context, scope } = ctx
  if (context.get("activeSegmentType") === "era" && type !== "era") {
    // Move focus before the era goes, so its blur stays inside the control
    dom.getSegmentEl(dom.getSegmentGroupEl(scope, index), type)?.focus({ preventScroll: true })
  }
  setIfChanged(ctx, "activeIndex", index)
  context.set("activeSegmentType", type)
  syncActiveSegmentIndex(ctx)
}

type SegmentPredicate = (segment: DateSegment) => boolean

export function goToNextSegment(ctx: Params<DateInputSchema>, predicate: SegmentPredicate = isFocusableSegment) {
  const index = ctx.context.get("activeIndex")
  const { allSegments, segments, localIndex } = resolveActiveSegment(ctx)
  const nextLocalIndex = segments.findIndex((s, i) => i > localIndex && predicate(s))

  if (nextLocalIndex !== -1) {
    setActiveSegment(ctx, index, segments[nextLocalIndex].type as SegmentType)
    return
  }

  // Advance to the first matching segment of the next date group (e.g. range mode)
  const nextGroupSegments = allSegments[index + 1]
  if (!nextGroupSegments) return

  const firstNextGroupLocalIndex = nextGroupSegments.findIndex(predicate)
  if (firstNextGroupLocalIndex === -1) return

  setActiveSegment(ctx, index + 1, nextGroupSegments[firstNextGroupLocalIndex].type as SegmentType)
}

export function goToPreviousSegment(ctx: Params<DateInputSchema>, predicate: SegmentPredicate = isFocusableSegment) {
  const index = ctx.context.get("activeIndex")
  const { allSegments, segments, localIndex } = resolveActiveSegment(ctx)
  const prevLocalIndex = segments.findLastIndex((s, i) => i < localIndex && predicate(s))

  if (prevLocalIndex !== -1) {
    setActiveSegment(ctx, index, segments[prevLocalIndex].type as SegmentType)
    return
  }

  // Retreat to the last matching segment of the previous date group (e.g. range mode)
  const prevGroupIndex = index - 1
  if (prevGroupIndex < 0) return
  const prevGroupSegments = allSegments[prevGroupIndex]
  if (!prevGroupSegments) return

  const lastPrevGroupLocalIndex = prevGroupSegments.findLastIndex(predicate)
  if (lastPrevGroupLocalIndex === -1) return

  setActiveSegment(ctx, prevGroupIndex, prevGroupSegments[lastPrevGroupLocalIndex].type as SegmentType)
}

// ---------------------------------------------------------------------------
// displayValues helpers
// ---------------------------------------------------------------------------

/** Returns the IncompleteDate for the currently active group. */
export function getActiveDisplayValue(ctx: Params<DateInputSchema>): IncompleteDate {
  const index = ctx.context.get("activeIndex")
  return ctx.context.get("displayValues")[index]
}

/** Replaces the IncompleteDate for the given group index and persists it. */
export function setDisplayValue(ctx: Params<DateInputSchema>, index: number, dv: IncompleteDate) {
  const displayValues = [...ctx.context.get("displayValues")]
  displayValues[index] = dv
  ctx.context.set("displayValues", displayValues)
  syncActiveSegmentIndex(ctx)
}
