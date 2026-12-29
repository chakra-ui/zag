import type { Scope } from "@zag-js/core"
import { getNearestTrack } from "@zag-js/utils/range"
import { escapeSelectorValue } from "@zag-js/dom-query"
import { parts } from "./scheduler.anatomy"

/* ID generators ---------------------------------------------------------------- */

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `scheduler:${ctx.id}`
export const getGridId = (ctx: Scope) => ctx.ids?.grid ?? `scheduler:${ctx.id}:grid`
export const getGridRowId = (ctx: Scope) => ctx.ids?.gridRow ?? `scheduler:${ctx.id}:grid-row`
export const getColumnHeadersId = (ctx: Scope) => ctx.ids?.columnHeaders ?? `scheduler:${ctx.id}:column-headers`
export const getAllDayRowId = (ctx: Scope) => ctx.ids?.allDayRow ?? `scheduler:${ctx.id}:all-day-row`
export const getEventId = (ctx: Scope, eventId: string) =>
  ctx.ids?.event?.(eventId) ?? `scheduler:${ctx.id}:event:${eventId}`
export const getTimeSlotId = (ctx: Scope, key: string) => ctx.ids?.timeSlot?.(key) ?? `scheduler:${ctx.id}:slot:${key}`
export const getDayColumnId = (ctx: Scope, key: string) => ctx.ids?.dayColumn?.(key) ?? `scheduler:${ctx.id}:day:${key}`
export const getDayCellId = (ctx: Scope, key: string) => ctx.ids?.dayCell?.(key) ?? `scheduler:${ctx.id}:cell:${key}`

/* Element getters -------------------------------------------------------------- */

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getGridEl = (ctx: Scope) => ctx.query(ctx.selector(parts.grid))
export const getEventEl = (ctx: Scope, eventId: string) =>
  ctx.query(`${ctx.selector(parts.event)}[data-event-id="${escapeSelectorValue(eventId)}"]`)

export const getFocusedDayCellTriggerEl = (ctx: Scope) => {
  const base = `[data-scheduler-day-cell-trigger="${escapeSelectorValue(ctx.id)}"][data-focus]`
  // a date can appear in two mini-grids, so prefer the in-month one
  return ctx.query<HTMLElement>(`${base}[data-in-month]`) ?? ctx.query<HTMLElement>(base)
}

export const getAllDayRowEl = (ctx: Scope) =>
  ctx.query<HTMLElement>(`[data-scheduler-all-day-row="${escapeSelectorValue(ctx.id)}"]`)

/** Which region a drag is over. */
export const isPointInAllDayRow = (ctx: Scope, point: { y: number }) => {
  const rect = getAllDayRowEl(ctx)?.getBoundingClientRect()
  if (!rect) return false
  return point.y >= rect.top && point.y <= rect.bottom
}

/**
 * The date of the all-day cell under a point, hit-tested rather than derived from the grid's geometry — a scrollbar on the time grid leaves the two column tracks slightly out of step.
 */
export const getAllDayCellDateAt = (ctx: Scope, point: { x: number; y: number }) => {
  const row = getAllDayRowEl(ctx)
  if (!row || !isPointInAllDayRow(ctx, point)) return null
  const cells = Array.from(
    row.querySelectorAll<HTMLElement>(`[data-scheduler-day-cell="${escapeSelectorValue(ctx.id)}"]`),
  )
  if (!cells.length) return null
  const hit =
    cells.find((cell) => {
      const rect = cell.getBoundingClientRect()
      return point.x >= rect.left && point.x < rect.right
    }) ??
    // past either edge, clamp to the nearest end so the drag still tracks
    (point.x < cells[0]!.getBoundingClientRect().left ? cells[0]! : cells[cells.length - 1]!)
  return hit.getAttribute("data-date")
}

/* Tracks ---------------------------------------------------------------------- */

const getTrackEls = (ctx: Scope, resourceId?: string) => {
  // a disabled resource takes no events
  const els = ctx.queryAll<HTMLElement>(
    `[data-scheduler-timeline-track="${escapeSelectorValue(ctx.id)}"]:not([data-disabled]), [data-scheduler-day-column="${escapeSelectorValue(ctx.id)}"]:not([data-disabled])`,
  )
  // columns only carry a resource when grouped by one
  return resourceId ? els.filter((el) => !el.dataset.resource || el.dataset.resource === resourceId) : els
}

export const isTimelineTrack = (el: HTMLElement) => el.hasAttribute("data-scheduler-timeline-track")

/** The track under a point: a lane by its height, a column by its x, or the nearest past either end */
export const getTrackElAt = (ctx: Scope, point: { x: number; y: number }, resourceId?: string) => {
  const tracks = getTrackEls(ctx, resourceId)
  if (!tracks.length) return null
  // timeline lanes stack down; day columns sit side by side
  const orientation = isTimelineTrack(tracks[0]!) ? "horizontal" : "vertical"
  const boxes = tracks.map((track) => ({ track, rect: track.getBoundingClientRect() }))
  return getNearestTrack(boxes, point, orientation) ?? null
}

/** The track a date sits on: the column of its day, or the lane of its resource */
export const getTrackElFor = (ctx: Scope, date: { toString(): string }, resourceId?: string) => {
  const tracks = getTrackEls(ctx, resourceId)
  const day = date.toString().slice(0, 10)
  return tracks.find((el) => isTimelineTrack(el) || el.dataset.date?.startsWith(day)) ?? null
}

/** An event inside the lane of a resource */
export const getTrackEventEl = (ctx: Scope, eventId: string, resourceId: string | undefined) => {
  const el = getEventEl(ctx, eventId)
  const track = el?.closest<HTMLElement>(`[data-scheduler-timeline-track="${escapeSelectorValue(ctx.id)}"]`)
  return track?.dataset.resource === resourceId ? el : null
}
