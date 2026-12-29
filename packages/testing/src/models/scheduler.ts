import { Model, partSelector } from "../model"
import type { Box, ClickOptions, Point, Target } from "../types"

const root = partSelector("scheduler", "root")
const event = partSelector("scheduler", "event")
const dayColumn = partSelector("scheduler", "day-column")
const allDayCell = `${partSelector("scheduler", "day-cell")}[data-all-day]`

export type EventEdge = "start" | "end"

export type SchedulerView = "day" | "week" | "month" | "year" | "agenda" | "timeline"

export interface EdgeOptions {
  /** Which end of the event. @default "end" */
  edge?: EventEdge | undefined
}

export interface HoldOptions {
  /** Lift the pointer at the end. Turn off to check the drag mid-gesture, then call `releasePointer`. @default true */
  release?: boolean | undefined
}

export interface DragEventOptions extends HoldOptions {}

export interface DragResizeHandleOptions extends EdgeOptions, HoldOptions {}

export interface ColumnOptions {
  /** The day, as `YYYY-MM-DD`. Times after it are ignored */
  date?: string | undefined
  /** The resource id, for a scheduler grouped by resource */
  resource?: string | undefined
}

export interface DropOptions extends ColumnOptions, HoldOptions {
  /** Drop on the day's all-day cell instead of its time column */
  allDay?: boolean | undefined
}

export interface ResizeOntoOptions extends EdgeOptions, HoldOptions {
  /** The all-day cell to pull the edge onto, as `YYYY-MM-DD` */
  date: string
}

export interface SelectSlotOptions extends ColumnOptions {
  /** Where the press starts, in px from the column's top */
  from: number
  /** Where the press ends, in px from the column's top */
  to: number
}

export interface TimelineSpan {
  /** Where the event starts, as a fraction of its lane's track */
  offset: number
  /** How much of the track the event covers */
  size: number
}

export interface AllDayPlacement {
  /** The all-day cell the bar starts in, counting from 0 */
  column: number
  /** How many cells wide the bar renders */
  span: number
}

const quote = (value: string) => value.replace(/"/g, '\\"')

const dateAttr = (date: string) => `[data-date^="${quote(date.slice(0, 10))}"]`

const center = (box: Box): Point => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 })

export interface NumberOfEventsOptions {
  id: string
  count: number
}

export interface NumberOfSeriesEventsOptions {
  seriesId: string
  count: number
}

export interface SeriesDatesOptions {
  seriesId: string
  dates: string[]
}

export interface EventInResourceOptions {
  id: string
  resource: string
}

/**
 * Drives a scheduler through its header, views, events and slots. Events are found by `data-event-id`; an event that
 * crosses days renders once per day, and the first is used. Days are `YYYY-MM-DD`
 */
export class SchedulerModel extends Model {
  static readonly anchor = root
  readonly component = "Scheduler"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get headerTitle() {
    return this.find({ from: this.rootPart, name: "headerTitle", css: partSelector("scheduler", "header-title") })
  }

  get previousTrigger() {
    return this.find({
      from: this.rootPart,
      name: "previousTrigger",
      css: partSelector("scheduler", "previous-trigger"),
    })
  }

  get nextTrigger() {
    return this.find({ from: this.rootPart, name: "nextTrigger", css: partSelector("scheduler", "next-trigger") })
  }

  get todayTrigger() {
    return this.find({ from: this.rootPart, name: "todayTrigger", css: partSelector("scheduler", "today-trigger") })
  }

  get grid() {
    return this.find({ from: this.rootPart, name: "grid", css: partSelector("scheduler", "grid") })
  }

  /** The polite live region that announces keyboard moves, resizes and cancelled drags */
  get liveRegion() {
    return this.find({ from: this.rootPart, name: "liveRegion", css: "[data-live-announcer]" })
  }

  viewItem(view: SchedulerView) {
    const css = `${partSelector("scheduler", "view-item")}[data-view="${quote(view)}"]`
    return this.find({ from: this.rootPart, name: `viewItem(${view})`, css })
  }

  event(id: string) {
    return this.find({ from: this.rootPart, name: `event(${id})`, css: `${event}[data-event-id="${quote(id)}"]` })
  }

  /** Every instance of a recurring series, whose ids are `<seriesId>:<n>` */
  seriesEvents(seriesId: string) {
    const css = `${event}[data-event-id^="${quote(seriesId)}:"]`
    return this.find({ from: this.rootPart, name: `seriesEvents(${seriesId})`, css })
  }

  eventResizeHandle(id: string, options: EdgeOptions = {}) {
    const edge = options.edge ?? "end"
    const css = `${partSelector("scheduler", "event-resize-handle")}[data-edge="${edge}"]`
    return this.find({ from: this.event(id), name: `eventResizeHandle(${id}, ${edge})`, css })
  }

  /** A day's time column, or every day's when no date is given */
  dayColumn(options: ColumnOptions = {}) {
    const date = options.date ? dateAttr(options.date) : ""
    const resource = options.resource ? `[data-resource="${quote(options.resource)}"]` : ""
    return this.find({
      from: this.rootPart,
      name: `dayColumn(${formatColumn(options)})`,
      css: dayColumn + date + resource,
    })
  }

  allDayCell(date: string) {
    return this.find({ from: this.rootPart, name: `allDayCell(${date})`, css: allDayCell + dateAttr(date) })
  }

  /** The "+N more" button for a day whose events don't all fit */
  moreEventsTrigger(date: string) {
    const css = partSelector("scheduler", "more-events") + dateAttr(date)
    return this.find({ from: this.rootPart, name: `moreEventsTrigger(${date})`, css })
  }

  /** The track of the timeline lane an event sits in */
  private timelineTrack(id: string) {
    return this.closest({
      from: this.event(id),
      name: `timelineTrack(${id})`,
      css: partSelector("scheduler", "timeline-track"),
    })
  }

  /** The day columns or timeline lanes that belong to a resource */
  resourceLane(resource: string) {
    const lanes = `:is(${dayColumn}, ${partSelector("scheduler", "timeline-row")})`
    return this.find({
      from: this.rootPart,
      name: `resourceLane(${resource})`,
      css: `${lanes}[data-resource="${quote(resource)}"]`,
    })
  }

  private eventInResource(id: string, resource: string) {
    const css = `${event}[data-event-id="${quote(id)}"]`
    return this.find({ from: this.resourceLane(resource), name: `event(${id}) in ${resource}`, css })
  }

  /** Where a drop lands: an all-day cell, a day column, or a resource's lane */
  private dropTarget(options: DropOptions) {
    if (options.allDay) {
      if (!options.date) throw new Error("an all-day drop needs a date")
      return this.allDayCell(options.date)
    }
    if (options.date) return this.dayColumn(options)
    if (options.resource) return this.resourceLane(options.resource)
    throw new Error("a drop needs a date or a resource")
  }

  protected parts() {
    return { root: this.rootPart, headerTitle: this.headerTitle, nextTrigger: this.nextTrigger }
  }

  private async attr(id: string, name: string) {
    return (await this.first(this.event(id)))?.attrs[name]
  }

  private async boxOf(target: Target) {
    await this.waitFor(target)
    const box = await this.driver.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    return box
  }

  /** The dates of the day columns the targets render in, sorted */
  private async columnDates(css: string) {
    const columns = await this.driver.snapshot(this.dayColumn())
    const dates: string[] = []
    for (const column of columns) {
      const date = column.attrs["data-date"].slice(0, 10)
      const resource = column.attrs["data-resource"]
      const inColumn = this.find({ from: this.dayColumn({ date, resource }), name: "inColumn", css })
      const matches = await this.driver.snapshot(inColumn)
      for (const match of matches) if (match.visible) dates.push(date)
    }
    return dates.sort()
  }

  // Actions

  clickPreviousTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickPreviousTrigger",
      options,
      run: (interactionType) => this.press({ target: this.previousTrigger, interactionType, force: options.force }),
    })
  }

  clickNextTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickNextTrigger",
      options,
      run: (interactionType) => this.press({ target: this.nextTrigger, interactionType, force: options.force }),
    })
  }

  clickTodayTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTodayTrigger",
      options,
      run: (interactionType) => this.press({ target: this.todayTrigger, interactionType, force: options.force }),
    })
  }

  selectView(view: SchedulerView, options: ClickOptions = {}) {
    return this.act({
      name: "selectView",
      args: [view],
      options,
      run: (interactionType) => this.press({ target: this.viewItem(view), interactionType, force: options.force }),
    })
  }

  clickMoreEventsTrigger(date: string, options: ClickOptions = {}) {
    return this.act({
      name: "clickMoreEventsTrigger",
      args: [date],
      options,
      run: (interactionType) =>
        this.press({ target: this.moreEventsTrigger(date), interactionType, force: options.force }),
    })
  }

  /** Focuses an event, where Enter activates it, arrows move it and Shift+arrows resize it */
  focusEvent(id: string) {
    return this.act({
      name: "focusEvent",
      args: [id],
      run: async () => {
        await this.waitFor(this.event(id))
        await this.driver.focus(this.event(id))
      },
    })
  }

  /** Drags an event by `offset` px from a point on its body clear of its resize handles */
  dragEvent(id: string, offset: Point, options: DragEventOptions = {}) {
    return this.act({
      name: "dragEvent",
      args: options.release === false ? [id, offset, { release: false }] : [id, offset],
      run: async () => {
        await this.waitFor(this.event(id))
        const from = await this.grabPoint(id)
        const to = { x: from.x + offset.x, y: from.y + offset.y }
        await this.driver.drag(this.event(id), { from, to, steps: 10, release: options.release })
      },
    })
  }

  /**
   * Drags an event onto a day, a resource or an all-day cell. Onto a day column it keeps its time, onto a timeline
   * lane its place along the lane; an all-day cell takes the pointer to its center
   */
  dragEventOnto(id: string, options: DropOptions) {
    return this.act({
      name: "dragEventOnto",
      args: [id, options],
      run: async () => {
        await this.waitFor(this.event(id))
        const from = await this.grabPoint(id)
        const box = await this.boxOf(this.event(id))
        const pointer = { x: box.x + from.x, y: box.y + from.y }
        const target = center(await this.boxOf(this.dropTarget(options)))
        // a day column keeps the pointer's height (its time); a timeline lane keeps its x
        const isLane = !options.allDay && !options.date
        const isColumn = !options.allDay && !!options.date
        const end = { x: isLane ? pointer.x : target.x, y: isColumn ? pointer.y : target.y }
        const to = { x: end.x - box.x, y: end.y - box.y }
        await this.driver.drag(this.event(id), { from, to, steps: 10, release: options.release })
      },
    })
  }

  /** Drags an event's resize handle by `offset` px from its center */
  dragEventResizeHandle(id: string, offset: Point, options: DragResizeHandleOptions = {}) {
    return this.act({
      name: "dragEventResizeHandle",
      args: [id, offset, ...(options.edge || options.release === false ? [options] : [])],
      run: async () => {
        const target = this.eventResizeHandle(id, options)
        const box = await this.boxOf(target)
        const from = { x: box.width / 2, y: box.height / 2 }
        const to = { x: from.x + offset.x, y: from.y + offset.y }
        await this.driver.drag(target, { from, to, steps: 10, release: options.release })
      },
    })
  }

  /** Pulls an all-day event's edge onto another day's cell, resizing it by whole days */
  dragEventResizeHandleOnto(id: string, options: ResizeOntoOptions) {
    return this.act({
      name: "dragEventResizeHandleOnto",
      args: [id, options],
      run: async () => {
        const target = this.eventResizeHandle(id, options)
        const box = await this.boxOf(target)
        const cell = center(await this.boxOf(this.allDayCell(options.date)))
        const from = { x: box.width / 2, y: box.height / 2 }
        const to = { x: cell.x - box.x, y: cell.y - box.y }
        await this.driver.drag(target, { from, to, steps: 10, release: options.release })
      },
    })
  }

  /** Presses on empty space in a day column and drags down it, selecting the time between */
  selectSlot(options: SelectSlotOptions) {
    return this.act({
      name: "selectSlot",
      args: [options],
      run: async () => {
        const column = this.dayColumn(options)
        const box = await this.boxOf(column)
        const x = box.width / 2
        await this.driver.drag(column, { from: { x, y: options.from }, to: { x, y: options.to }, steps: 5 })
      },
    })
  }

  // Grabbers

  /** Waits for the title to render, so a read right after load isn't `null` */
  async grabHeaderTitle() {
    return (await this.waitFor(this.headerTitle)).text
  }

  async grabEventBox(id: string): Promise<Box | null> {
    return this.driver.box(this.event(id))
  }

  async grabGridBox(): Promise<Box | null> {
    return this.driver.box(this.grid)
  }

  /**
   * Where a timed event can be pressed to drag it, relative to its box. Short events are barely taller than their end
   * handle, so the center would resize instead
   */
  async grabPoint(id: string): Promise<Point> {
    const [box, handle] = await Promise.all([
      this.driver.box(this.event(id)),
      this.driver.box(this.eventResizeHandle(id)),
    ])
    if (!box) throw new Error(`event(${id}) has no box`)
    const handleBelow = handle && handle.y > box.y + 1
    const bodyEnd = handleBelow ? handle.y - box.y : box.height
    return { x: box.width / 2, y: bodyEnd / 2 }
  }

  /** Where a timeline event sits along its lane, as fractions of the track */
  async grabTimelineSpan(id: string): Promise<TimelineSpan> {
    const [box, track] = await Promise.all([this.driver.box(this.event(id)), this.driver.box(this.timelineTrack(id))])
    if (!box || !track) throw new Error(`event(${id}) is not in a timeline track`)
    return { offset: (box.x - track.x) / track.width, size: box.width / track.width }
  }

  /** The width of one slot along the timeline, so a drag can move an event by whole slots */
  async grabTimelineSlotWidth() {
    const slot = this.find({
      from: this.rootPart,
      name: "timelineSlot",
      css: partSelector("scheduler", "timeline-slot"),
    })
    const box = await this.boxOf(slot)
    return box.width
  }

  /** The all-day cell a bar starts in, and how many cells wide it renders */
  async grabAllDayPlacement(id: string): Promise<AllDayPlacement> {
    const bar = await this.boxOf(this.event(id))
    const cells = await this.driver.snapshot(this.find({ from: this.rootPart, name: "allDayCells", css: allDayCell }))
    for (let column = 0; column < cells.length; column++) {
      const cell = await this.driver.box(this.allDayCell(cells[column].attrs["data-date"]))
      if (cell && bar.x + 1 >= cell.x && bar.x + 1 < cell.x + cell.width) {
        return { column, span: Math.round(bar.width / cell.width) }
      }
    }
    throw new Error(`event(${id}) is not in an all-day cell`)
  }

  /** The days a recurring series renders on, sorted */
  async grabSeriesDates(seriesId: string) {
    return this.columnDates(`${event}[data-event-id^="${quote(seriesId)}:"]`)
  }

  /** The ids of a recurring series' instances, in document order */
  async grabSeriesIds(seriesId: string) {
    const events = await this.driver.snapshot(this.seriesEvents(seriesId))
    return events.map((el) => el.attrs["data-event-id"])
  }

  /** The resources whose day columns show the drag preview */
  async grabDragPreviewResources() {
    const columns = await this.driver.snapshot(this.dayColumn())
    const resources: string[] = []
    for (const column of columns) {
      const options = { date: column.attrs["data-date"], resource: column.attrs["data-resource"] }
      const preview = this.find({
        from: this.dayColumn(options),
        name: "dragPreview",
        css: partSelector("scheduler", "drag-ghost"),
      })
      if ((await this.first(preview))?.visible) resources.push(options.resource ?? "")
    }
    return resources
  }

  // Assertions

  /** The header title contains this text */
  seeHeaderTitle(text: string) {
    return this.see({
      name: "seeHeaderTitle",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.headerTitle))?.text
        return { pass: !!actual?.includes(text), actual: `header title is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeView(view: SchedulerView) {
    return this.see({
      name: "seeView",
      args: [view],
      check: async () => {
        const actual = (await this.first(this.rootPart))?.attrs["data-view"]
        return { pass: actual === view, actual: `view is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The live region has announced this text */
  seeAnnouncement(text: string) {
    return this.see({
      name: "seeAnnouncement",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.liveRegion))?.text ?? ""
        return { pass: actual.includes(text), actual: `live region says ${JSON.stringify(actual)}` }
      },
    })
  }

  seeEvent(id: string) {
    return this.see({
      name: "seeEvent",
      args: [id],
      check: async () => ({ pass: !!(await this.first(this.event(id)))?.visible, actual: "event is not visible" }),
    })
  }

  dontSeeEvent(id: string) {
    return this.see({
      name: "dontSeeEvent",
      args: [id],
      check: async () => ({ pass: !(await this.first(this.event(id)))?.visible, actual: "event is visible" }),
    })
  }

  /** The event renders this many times, once per day it crosses */
  seeNumberOfEvents(options: NumberOfEventsOptions) {
    const { id, count } = options
    return this.see({
      name: "seeNumberOfEvents",
      args: [options],
      check: async () => {
        const actual = (await this.driver.snapshot(this.event(id))).length
        return { pass: actual === count, actual: `event renders ${actual} times` }
      },
    })
  }

  /** The recurring series renders this many instances */
  seeNumberOfSeriesEvents(options: NumberOfSeriesEventsOptions) {
    const { seriesId, count } = options
    return this.see({
      name: "seeNumberOfSeriesEvents",
      args: [options],
      check: async () => {
        const actual = (await this.driver.snapshot(this.seriesEvents(seriesId))).length
        return { pass: actual === count, actual: `series renders ${actual} instances` }
      },
    })
  }

  /** The recurring series renders on exactly these days */
  seeSeriesDates(options: SeriesDatesOptions) {
    const { seriesId, dates } = options
    return this.see({
      name: "seeSeriesDates",
      args: [options],
      check: async () => {
        const actual = await this.grabSeriesDates(seriesId)
        return { pass: actual.join() === [...dates].sort().join(), actual: `series renders on ${actual.join(", ")}` }
      },
    })
  }

  seeEventIsAllDay(id: string) {
    return this.see({
      name: "seeEventIsAllDay",
      args: [id],
      check: async () => ({ pass: (await this.attr(id, "data-all-day")) != null, actual: "event is timed" }),
    })
  }

  seeEventIsFocused(id: string) {
    return this.see({
      name: "seeEventIsFocused",
      args: [id],
      check: async () => ({ pass: !!(await this.first(this.event(id)))?.focused, actual: "event is not focused" }),
    })
  }

  seeEventIsDragging(id: string) {
    return this.see({
      name: "seeEventIsDragging",
      args: [id],
      check: async () => ({ pass: (await this.attr(id, "data-dragging")) != null, actual: "event is not dragging" }),
    })
  }

  dontSeeEventIsDragging(id: string) {
    return this.see({
      name: "dontSeeEventIsDragging",
      args: [id],
      check: async () => {
        const el = await this.first(this.event(id))
        return { pass: !!el && el.attrs["data-dragging"] == null, actual: "event is dragging" }
      },
    })
  }

  /** The event is mid-drag over a time it can't be dropped at */
  seeEventIsInvalid(id: string) {
    return this.see({
      name: "seeEventIsInvalid",
      args: [id],
      check: async () => ({ pass: (await this.attr(id, "data-invalid")) != null, actual: "event is valid" }),
    })
  }

  dontSeeEventIsInvalid(id: string) {
    return this.see({
      name: "dontSeeEventIsInvalid",
      args: [id],
      check: async () => {
        const el = await this.first(this.event(id))
        return { pass: !!el && el.attrs["data-invalid"] == null, actual: "event is invalid" }
      },
    })
  }

  seeEventIsDisabled(id: string) {
    return this.see({
      name: "seeEventIsDisabled",
      args: [id],
      check: async () => ({ pass: (await this.attr(id, "data-disabled")) != null, actual: "event is enabled" }),
    })
  }

  /** The event overlaps another one */
  seeEventHasConflict(id: string) {
    return this.see({
      name: "seeEventHasConflict",
      args: [id],
      check: async () => ({ pass: (await this.attr(id, "data-conflict")) != null, actual: "event has no conflict" }),
    })
  }

  dontSeeEventHasConflict(id: string) {
    return this.see({
      name: "dontSeeEventHasConflict",
      args: [id],
      check: async () => {
        const el = await this.first(this.event(id))
        return { pass: !!el && el.attrs["data-conflict"] == null, actual: "event has a conflict" }
      },
    })
  }

  /** The event renders in the resource's day column or timeline lane */
  seeEventInResource(options: EventInResourceOptions) {
    const { id, resource } = options
    return this.see({
      name: "seeEventInResource",
      args: [options],
      check: async () => ({
        pass: !!(await this.first(this.eventInResource(id, resource)))?.visible,
        actual: `event is not in ${resource}`,
      }),
    })
  }

  dontSeeEventInResource(options: EventInResourceOptions) {
    const { id, resource } = options
    return this.see({
      name: "dontSeeEventInResource",
      args: [options],
      check: async () => ({
        pass: !(await this.first(this.eventInResource(id, resource))),
        actual: `event is in ${resource}`,
      }),
    })
  }

  seeResourceIsDisabled(resource: string) {
    return this.see({
      name: "seeResourceIsDisabled",
      args: [resource],
      check: async () => {
        const el = await this.first(this.resourceLane(resource))
        return { pass: el?.attrs["data-disabled"] != null, actual: `${resource} is enabled` }
      },
    })
  }

  /** Neither the drag preview nor the origin marker shows in any day column */
  dontSeeDragPreview() {
    const overlays = `:is(${partSelector("scheduler", "drag-ghost")}, ${partSelector("scheduler", "drag-origin")})`
    const target = this.find({ from: this.rootPart, name: "dragOverlays", css: `${dayColumn} ${overlays}` })
    return this.see({
      name: "dontSeeDragPreview",
      check: async () => {
        const shown = (await this.driver.snapshot(target)).filter((el) => el.visible).length
        return { pass: shown === 0, actual: `${shown} drag overlays show` }
      },
    })
  }

  /** A slot selection is in progress */
  seeSelectingSlot() {
    return this.see({
      name: "seeSelectingSlot",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: el?.attrs["data-selecting-slot"] != null, actual: "no slot is being selected" }
      },
    })
  }

  dontSeeSelectingSlot() {
    return this.see({
      name: "dontSeeSelectingSlot",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: !!el && el.attrs["data-selecting-slot"] == null, actual: "a slot is being selected" }
      },
    })
  }
}

function formatColumn({ date, resource }: ColumnOptions) {
  return [date, resource].filter(Boolean).join(", ")
}
