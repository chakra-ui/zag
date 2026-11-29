import type { Scope } from "@zag-js/core"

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

export const getRootEl = (ctx: Scope) => ctx.getById(getRootId(ctx))
export const getGridEl = (ctx: Scope) => ctx.getById(getGridId(ctx))
export const getEventEl = (ctx: Scope, eventId: string) => ctx.getById(getEventId(ctx, eventId))

export const getFocusedDayCellTriggerEl = (ctx: Scope) => {
  const base = `[data-scheduler-day-cell-trigger="${ctx.id}"][data-focus]`
  // a date can appear in two mini-grids, so prefer the in-month one
  return ctx.query<HTMLElement>(`${base}[data-in-month]`) ?? ctx.query<HTMLElement>(base)
}

export const getAllDayRowEl = (ctx: Scope) => ctx.query<HTMLElement>(`[data-scheduler-all-day-row="${ctx.id}"]`)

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
  const cells = Array.from(row.querySelectorAll<HTMLElement>(`[data-scheduler-day-cell="${ctx.id}"]`))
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
    `[data-scheduler-timeline-track="${ctx.id}"]:not([data-disabled]), [data-scheduler-day-column="${ctx.id}"]:not([data-disabled])`,
  )
  // columns only carry a resource when grouped by one
  return resourceId ? els.filter((el) => !el.dataset.resource || el.dataset.resource === resourceId) : els
}

export const isTimelineTrack = (el: HTMLElement) => el.hasAttribute("data-scheduler-timeline-track")

/** The track under a point: a lane by its height, a column by its x, or the nearest past either end */
export const getTrackElAt = (ctx: Scope, point: { x: number; y: number }, resourceId?: string) => {
  const tracks = getTrackEls(ctx, resourceId)
  if (!tracks.length) return null
  let nearest = tracks[0]!
  let distance = Infinity
  for (const track of tracks) {
    const rect = track.getBoundingClientRect()
    const [from, to, at] = isTimelineTrack(track) ? [rect.top, rect.bottom, point.y] : [rect.left, rect.right, point.x]
    const d = at < from ? from - at : at > to ? at - to : 0
    if (d === 0) return track
    if (d < distance) [nearest, distance] = [track, d]
  }
  return nearest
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
  const track = el?.closest<HTMLElement>(`[data-scheduler-timeline-track="${ctx.id}"]`)
  return track?.dataset.resource === resourceId ? el : null
}
