import { Model, partSelector } from "../model"
import type { Box, ClickOptions, Point } from "../types"

const root = partSelector("scheduler", "root")
const event = partSelector("scheduler", "event")

export type EventEdge = "start" | "end"

export interface EdgeOptions {
  /** Which end of the event. @default "end" */
  edge?: EventEdge | undefined
}

export interface TimelineSpan {
  /** Where the event starts, as a fraction of its lane's track */
  offset: number
  /** How much of the track the event covers */
  size: number
}

const quote = (value: string) => value.replace(/"/g, '\\"')

/**
 * Drives a scheduler through its header, events and resize handles. Events are found by `data-event-id`; an event that
 * crosses days renders once per day, and the first is used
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

  event(id: string) {
    return this.find({ from: this.rootPart, name: `event(${id})`, css: `${event}[data-event-id="${quote(id)}"]` })
  }

  eventResizeHandle(id: string, options: EdgeOptions = {}) {
    const edge = options.edge ?? "end"
    const css = `${partSelector("scheduler", "event-resize-handle")}[data-edge="${edge}"]`
    return this.find({ from: this.event(id), name: `eventResizeHandle(${id}, ${edge})`, css })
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
    const lanes = `:is(${partSelector("scheduler", "day-column")}, ${partSelector("scheduler", "timeline-row")})`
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

  protected parts() {
    return { root: this.rootPart, headerTitle: this.headerTitle, nextTrigger: this.nextTrigger }
  }

  private edgeArgs(options: EdgeOptions) {
    return options.edge ? [{ edge: options.edge }] : []
  }

  private async attr(id: string, name: string) {
    return (await this.first(this.event(id)))?.attrs[name]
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
  dragEvent(id: string, offset: Point) {
    return this.act({
      name: "dragEvent",
      args: [id, offset],
      run: async () => {
        await this.waitFor(this.event(id))
        const from = await this.grabPoint(id)
        await this.driver.drag(this.event(id), { from, to: { x: from.x + offset.x, y: from.y + offset.y }, steps: 10 })
      },
    })
  }

  /** Drags an event's resize handle by `offset` px from its center */
  dragEventResizeHandle(id: string, offset: Point, options: EdgeOptions = {}) {
    return this.act({
      name: "dragEventResizeHandle",
      args: [id, offset, ...this.edgeArgs(options)],
      run: async () => {
        const target = this.eventResizeHandle(id, options)
        await this.waitFor(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error(`event(${id}) has no resize handle box`)
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(target, { from, to: { x: from.x + offset.x, y: from.y + offset.y }, steps: 10 })
      },
    })
  }

  // Grabbers

  async grabHeaderTitle() {
    return (await this.first(this.headerTitle))?.text ?? null
  }

  async grabEventBox(id: string): Promise<Box | null> {
    return this.driver.box(this.event(id))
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

  // Assertions

  /** The header title contains this text */
  seeHeaderTitle(text: string) {
    return this.see({
      name: "seeHeaderTitle",
      args: [text],
      check: async () => {
        const actual = await this.grabHeaderTitle()
        return { pass: !!actual?.includes(text), actual: `header title is ${JSON.stringify(actual)}` }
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
  seeEventInResource(id: string, resource: string) {
    return this.see({
      name: "seeEventInResource",
      args: [id, resource],
      check: async () => ({
        pass: !!(await this.first(this.eventInResource(id, resource)))?.visible,
        actual: `event is not in ${resource}`,
      }),
    })
  }

  dontSeeEventInResource(id: string, resource: string) {
    return this.see({
      name: "dontSeeEventInResource",
      args: [id, resource],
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
}
