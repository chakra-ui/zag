import { getLocalTimeZone, parseDateTime, type CalendarDateTime } from "@internationalized/date"
import { createMachine, memo, type Params, type PropFn, type Scope } from "@zag-js/core"
import { AnimationFrame, isFocusOutside, whenNode } from "@zag-js/dom-query"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { mergeWithDefault } from "@zag-js/utils/object"
import { defaultTranslations } from "./scheduler.translations"
import type { Required } from "@zag-js/types"
import { createAutoScroll, getScrollParent } from "@zag-js/dom-query/scroll"
import { trackDrag } from "@zag-js/dom-query/drag"
import * as dom from "./scheduler.dom"
import type { SchedulerEvent, SchedulerSchema, SchedulerTranslations } from "./scheduler.types"
import {
  createDayCellLabels,
  createFormatters,
  createHourRange,
  getDaysBetween,
  getFocusDateForKey,
  getToday,
  getVisibleRange,
  maxDateTime,
  minDateTime,
  shiftDate,
  startOfDay,
  type TimeRange,
} from "./utils/date"
import { findEvent, findResource } from "./utils/layout"
import { createColumnTrack, createLaneTrack, fromTrackRange, getDropDelta, toTrackRange } from "./utils/track"
import { createRangeEdit, drawRange, stepRange } from "@zag-js/utils/range"

const WORK_WEEK_DAYS = [1, 2, 3, 4, 5]

/** Length an all-day event takes on when dropped into the time grid, matching FullCalendar. */
const DEFAULT_TIMED_DURATION_MINUTES = 60
const NO_EVENTS: SchedulerSchema["props"]["events"] = []
const NO_RESOURCES: SchedulerSchema["props"]["resources"] = []

export const machine = createMachine<SchedulerSchema>({
  props({ props }) {
    return {
      defaultView: "week",
      slotInterval: 30,
      dayStartHour: 0,
      dayEndHour: 24,
      workWeekDays: WORK_WEEK_DAYS,
      locale: "en-US",
      timeZone: getLocalTimeZone(),
      dir: "ltr",
      showCurrentTime: true,
      showWeekNumbers: false,
      events: NO_EVENTS,
      resources: NO_RESOURCES,
      groupBy: "date",
      maxRecurrenceInstances: 2000,
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable }) {
    return {
      view: bindable(() => ({
        defaultValue: prop("defaultView"),
        value: prop("view"),
        onChange(view) {
          prop("onViewChange")?.({ view })
        },
      })),
      date: bindable(() => ({
        defaultValue: prop("defaultDate") ?? getToday(prop("timeZone")),
        value: prop("date"),
        onChange(date) {
          prop("onDateChange")?.({ date })
        },
      })),
      focusedEventId: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      focusedDate: bindable<CalendarDateTime | null>(() => ({
        defaultValue: null,
      })),
      selectedEventId: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      selectedSlot: bindable<{ start: CalendarDateTime; end: CalendarDateTime } | null>(() => ({
        defaultValue: null,
      })),
      liveEdit: bindable<SchedulerSchema["context"]["liveEdit"]>(() => ({
        defaultValue: null,
      })),
    }
  },

  refs() {
    return {
      grabDay: null,
      rangeEdit: null,
      cancelFocusWait: null,
      liveRegion: null,
      focusFrame: AnimationFrame.create(),
    }
  },

  exit: ["cancelFocusFrame"],

  effects: ["trackLiveRegion"],

  computed: {
    visibleRange: memo(
      ({ context, prop }) => [context.get("view"), context.get("date"), prop("locale"), prop("startOfWeek")],
      ([view, date, locale, startOfWeek]) => getVisibleRange({ view, date, locale, firstDay: startOfWeek }),
    ),
    formatters: memo(
      ({ prop }) => [prop("locale"), prop("timeZone")],
      ([locale, timeZone]) => createFormatters({ locale, timeZone }),
    ),
    dayCellLabels: memo(
      ({ prop, computed }) => [prop("locale"), prop("timeZone"), computed("visibleRange")],
      ([locale, timeZone, range]) => createDayCellLabels({ locale, timeZone, range }),
    ),
    hourRange: memo(
      ({ prop }) => [prop("dayStartHour"), prop("dayEndHour"), prop("locale")],
      ([dayStartHour, dayEndHour, locale]) => createHourRange({ dayStartHour, dayEndHour, locale }),
    ),
    isInteractive: ({ prop }) => !prop("disabled"),
  },

  on: {
    "VIEW.SET": { actions: ["setView"] },
    "DATE.SET": { actions: ["setDate"] },
    "GOTO.TODAY": { actions: ["goToToday"] },
    "GOTO.NEXT": { actions: ["goToNext"] },
    "GOTO.PREV": { actions: ["goToPrevious"] },
    "EVENT.CLICK": { actions: ["invokeOnEventClick", "clearSelectedSlot"] },
    "EVENT.FOCUS": { actions: ["setFocusedEvent"] },
    "EVENT.BLUR": { actions: ["clearFocusedEvent"] },
    "FOCUS_DATE.KEYDOWN": { actions: ["handleFocusDateKeydown"] },
    "FOCUS_DATE.SET": { actions: ["setFocusedDate"] },
    "FOCUS_DATE.CLEAR": { actions: ["clearFocusedDate"] },
  },

  watch({ track, context, action }) {
    track([() => context.get("focusedDate")?.toString() ?? ""], () => {
      action(["focusActiveDayCell"])
    })
  },

  states: {
    idle: {
      on: {
        "SLOT.POINTER_DOWN": {
          guard: "isNotDisabled",
          target: "editing",
          actions: ["startEdit", "clearSelectedEvent", "clearSelectedSlot"],
        },
        "EVENT.POINTER_DOWN": {
          guard: "canDragEvent",
          target: "editing",
          actions: ["startEdit", "clearSelectedSlot"],
        },
        "RESIZE_HANDLE.POINTER_DOWN": {
          guard: "canResizeEvent",
          target: "editing",
          actions: ["startEdit", "clearSelectedSlot"],
        },
        ESCAPE: { actions: ["clearSelectedEvent", "clearSelectedSlot"] },
        "EVENT.STEP": {
          guard: "canStepEvent",
          actions: ["stepEvent"],
        },
      },
    },

    // drawing a slot, or moving or resizing an event
    editing: {
      effects: ["trackDrag"],
      on: {
        POINTER_MOVE: { actions: ["updateEdit"] },
        POINTER_UP: { target: "idle", actions: ["commitEdit", "clearEdit"] },
        ESCAPE: { target: "idle", actions: ["announceEditCancelled", "clearEdit"] },
      },
    },
  },

  implementations: {
    guards: {
      isNotDisabled({ prop }) {
        return !prop("disabled")
      },
      canStepEvent({ prop, event }) {
        if (prop("disabled")) return false
        const evt = findEvent(prop("events"), event.eventId)
        if (!evt || evt.disabled || evt.allDay) return false
        const canEdit = event.step.type === "resize" ? prop("canResizeEvent") : prop("canDragEvent")
        return canEdit?.(evt) ?? true
      },
      canDragEvent({ prop, event }) {
        if (prop("disabled")) return false
        const evt = findEvent(prop("events"), event.eventId)
        if (!evt || evt.disabled) return false
        return prop("canDragEvent")?.(evt) ?? true
      },
      canResizeEvent({ prop, event }) {
        if (prop("disabled")) return false
        const evt = findEvent(prop("events"), event.eventId)
        if (!evt || evt.disabled) return false
        return prop("canResizeEvent")?.(evt) ?? true
      },
    },

    effects: {
      trackLiveRegion({ refs, scope }) {
        // inside the root so a modal doesn't hide it
        const liveRegion = createLiveRegion({
          level: "polite",
          document: scope.getDoc(),
          root: () => dom.getRootEl(scope),
        })
        refs.set("liveRegion", liveRegion)
        return () => liveRegion.destroy()
      },
      trackDrag({ scope, send, event }) {
        const gridEl = dom.getGridEl(scope)
        const scrollEl = gridEl ? getScrollParent(gridEl) : null
        let lastPoint = event.point

        // scrolling moves the grid under a still pointer, so the drop time has to follow
        const autoScroll = scrollEl
          ? createAutoScroll(scrollEl, {
              threshold: 50,
              onScroll: () => send({ type: "POINTER_MOVE", point: lastPoint }),
            })
          : null

        const cleanupTracker = trackDrag(scope.getDoc(), {
          startPoint: event.point,
          pointerId: event.pointerId,
          onMove({ point }) {
            lastPoint = point
            autoScroll?.move(point.x, point.y)
            send({ type: "POINTER_MOVE", point })
          },
          onEnd({ cancelled }) {
            autoScroll?.stop()
            send({ type: cancelled ? "ESCAPE" : "POINTER_UP" })
          },
        })

        return () => {
          autoScroll?.stop()
          cleanupTracker()
        }
      },
    },

    actions: {
      setView({ context, event }) {
        context.set("view", event.view)
      },
      setDate({ context, event }) {
        context.set("date", event.date)
      },
      goToToday({ context, prop }) {
        context.set("date", getToday(prop("timeZone")))
      },
      goToNext({ context }) {
        context.set("date", shiftDate(context.get("view"), context.get("date"), 1))
      },
      goToPrevious({ context }) {
        context.set("date", shiftDate(context.get("view"), context.get("date"), -1))
      },
      invokeOnEventClick({ context, prop, event }) {
        const evt = findEvent(prop("events"), event.eventId)
        if (!evt) return
        context.set("selectedEventId", event.eventId)
        prop("onEventClick")?.({ event: evt })
      },
      clearSelectedSlot({ context }) {
        context.set("selectedSlot", null)
      },
      clearSelectedEvent({ context }) {
        context.set("selectedEventId", null)
      },
      setFocusedEvent({ context, event }) {
        context.set("focusedEventId", event.eventId)
      },
      clearFocusedEvent({ context }) {
        context.set("focusedEventId", null)
      },

      setFocusedDate({ context, event }) {
        context.set("focusedDate", event.date)
      },
      clearFocusedDate({ context }) {
        context.set("focusedDate", null)
      },
      focusActiveDayCell({ scope, context, refs }) {
        if (!context.get("focusedDate")) return
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.getFocusedDayCellTriggerEl(scope)?.focus({ preventScroll: true })
        })
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
        refs.get("cancelFocusWait")?.()
      },
      handleFocusDateKeydown({ context, event, prop }) {
        const cur = context.get("focusedDate") ?? context.get("date")
        if (event.key === "Enter" || event.key === " ") {
          prop("onDayActivate")?.({ date: cur })
          return
        }
        const next = getFocusDateForKey({
          key: event.key,
          date: cur,
          locale: prop("locale"),
          startOfWeek: prop("startOfWeek"),
        })
        if (next) context.set("focusedDate", next)
      },

      startEdit(params) {
        const { refs, context, event, prop, scope } = params
        const evt = findEvent(prop("events"), event.eventId)
        const origin: TimeRange = evt ?? { start: event.start, end: event.start }
        const resourceId = evt ? evt.resourceId : event.resource?.id
        const type = !evt
          ? "draw"
          : event.edge === "start"
            ? "resize-start"
            : event.edge === "end"
              ? "resize-end"
              : "move"

        // keeps where the event was grabbed, so it doesn't jump to put an edge under the pointer
        const track = evt?.allDay ? null : createTrack(params, dom.getTrackElFor(scope, origin.start, resourceId))
        const value = !track ? 0 : evt ? track.valueAt(event.point) : track.toValue(origin.start)
        const range = track && toTrackRange(track, origin)
        const rangeEdit = !range
          ? null
          : type === "draw"
            ? createRangeEdit({ type, value })
            : type === "move"
              ? createRangeEdit({ type, range, value })
              : createRangeEdit({ type: "resize", edge: type === "resize-start" ? "start" : "end", range, value })
        refs.set("rangeEdit", rangeEdit)
        refs.set("grabDay", dayAtPoint(scope, event.point, resourceId))

        context.set("liveEdit", {
          type,
          eventId: evt?.id ?? null,
          origin,
          start: origin.start,
          end: evt ? origin.end : event.end,
          allDay: !!evt?.allDay,
          resourceId,
          moved: false,
        })
      },
      updateEdit(params) {
        const { refs, context, event, prop, scope } = params
        const prev = context.get("liveEdit")
        if (!prev) return

        const { type, origin, resourceId } = prev
        const evt = findEvent(prop("events"), prev.eventId ?? undefined)
        const timeline = context.get("view") === "timeline"
        // a drag over the all-day row makes the event all-day. Reported, never applied.
        const allDay = type === "move" ? !timeline && dom.isPointInAllDayRow(scope, event.point) : !!evt?.allDay

        let next: Pick<LiveEdit, "start" | "end" | "resourceId"> | null = null

        if (allDay) {
          // whole days: a move shifts both ends, a resize moves one, never past the other
          const day = dayAtPoint(scope, event.point, resourceId)
          const grabDay = refs.get("grabDay")
          if (!day || !grabDay) return
          const days = getDaysBetween(grabDay, day)
          next =
            type === "resize-start"
              ? { start: minDateTime(day, origin.end), end: origin.end, resourceId }
              : type === "resize-end"
                ? { start: origin.start, end: maxDateTime(day, origin.start), resourceId }
                : {
                    start: startOfDay(origin.start.add({ days })),
                    end: startOfDay(origin.end.add({ days })),
                    resourceId,
                  }
        } else {
          // a move picks the column or lane under the pointer; a draw or resize stays on its edge's day
          const trackEl =
            type === "move"
              ? dom.getTrackElAt(scope, event.point, timeline ? undefined : resourceId)
              : dom.getTrackElFor(scope, type === "resize-end" ? origin.end : origin.start, resourceId)
          const track = createTrack(params, trackEl)
          if (!track) return

          const value = track.valueAt(event.point)
          const rangeEdit = refs.get("rangeEdit")
          const range = toTrackRange(track, origin)
          // in the grid an overnight event's start stays in the column while its end runs past it
          const rules =
            type === "move" && !timeline
              ? { ...track.rules, max: track.rules.max! + range.end - range.start - track.rules.step! }
              : track.rules
          // all-day -> timed: a day span can't map to minutes, so it takes the default length
          const result = rangeEdit
            ? rangeEdit.update(value, rules)
            : drawRange(value, value, { ...track.rules, size: DEFAULT_TIMED_DURATION_MINUTES })
          next = { ...fromTrackRange(track, result.range, origin), resourceId: track.resourceId ?? resourceId }
        }

        const unchanged =
          prev.start.compare(next.start) === 0 &&
          prev.end.compare(next.end) === 0 &&
          prev.allDay === allDay &&
          prev.resourceId === next.resourceId
        if (unchanged) return

        const live = { ...prev, ...next, allDay, moved: true }
        context.set("liveEdit", { ...live, invalid: !!evt && !isDropAllowed(prop, live) })
      },
      commitEdit(params) {
        const { prop, context } = params
        const live = context.get("liveEdit")
        if (!live || live.invalid) return
        const { start, end, type } = live

        if (type === "draw") {
          context.set("selectedSlot", { start, end })
          const resource = prop("resources").find((resource) => resource.id === live.resourceId)
          prop("onSlotSelect")?.({ start, end, allDay: false, action: live.moved ? "drag" : "click", resource })
          return
        }

        const evt = findEvent(prop("events"), live.eventId ?? undefined)
        const unchanged =
          start.compare(live.origin.start) === 0 &&
          end.compare(live.origin.end) === 0 &&
          live.resourceId === evt?.resourceId &&
          live.allDay === !!evt?.allDay
        if (!evt || unchanged) return
        if (type === "move") {
          const delta = getDropDelta(evt.start, start)
          const resource = getLiveResource(prop, live)
          prop("onEventDrop")?.({ event: evt, newStart: start, newEnd: end, allDay: live.allDay, delta, resource })
          announceEdit(params, "eventMoved", evt, live)
        } else {
          const edge = type === "resize-start" ? "start" : "end"
          prop("onEventResize")?.({ event: evt, newStart: start, newEnd: end, edge })
          announceEdit(params, "eventResized", evt, live)
        }
      },
      announceEditCancelled(params) {
        const live = params.context.get("liveEdit")
        const evt = findEvent(params.prop("events"), live?.eventId ?? undefined)
        if (!evt || !live?.moved) return
        announce(params, (t) => t.eventEditCancelled(evt))
      },
      clearEdit({ refs, context }) {
        refs.set("rangeEdit", null)
        refs.set("grabDay", null)
        context.set("liveEdit", null)
      },

      stepEvent(params) {
        const { event, prop, scope, refs } = params
        const evt = findEvent(prop("events"), event.eventId)
        if (!evt) return

        const track = createTrack(params, dom.getTrackElFor(scope, evt.start, evt.resourceId))
        if (!track) return

        const { step } = event
        const range = toTrackRange(track, evt)

        if (step.type === "resize") {
          const { start, end } = fromTrackRange(track, stepRange(range, step, track.rules).range, evt)
          if (end.compare(evt.end) === 0) return
          prop("onEventResize")?.({ event: evt, newStart: start, newEnd: end, edge: "end" })
          announceEdit(params, "eventResized", evt, { start, end, allDay: false, resourceId: evt.resourceId })
          return
        }

        let resourceId = evt.resourceId
        let next = range
        if (step.type === "resource") {
          const resources = prop("resources").filter((resource) => !resource.disabled)
          const index = resources.findIndex((resource) => resource.id === evt.resourceId)
          resourceId = resources[index + step.direction]?.id
          if (!resourceId) return
        } else {
          next = stepRange(range, step, track.rules).range
          if (next.start === range.start) return
        }

        const { start, end } = fromTrackRange(track, next, evt)
        const live = { eventId: evt.id, start, end, allDay: false, resourceId }
        if (!isDropAllowed(prop, live)) return
        prop("onEventDrop")?.({
          event: evt,
          newStart: start,
          newEnd: end,
          allDay: false,
          delta: getDropDelta(evt.start, start),
          resource: getLiveResource(prop, live),
        })
        announceEdit(params, "eventMoved", evt, live)

        // the event renders in its new lane, which remounts it, so focus follows once it's there
        if (resourceId === evt.resourceId) return
        refs.get("cancelFocusWait")?.()
        const cancel = whenNode(
          () => dom.getTrackEventEl(scope, evt.id, resourceId),
          (el) => el.focus({ preventScroll: true }),
          { defer: true, getRootNode: () => scope.getDoc() },
        )
        refs.set("cancelFocusWait", cancel)
      },
    },
  },
})

type LiveEdit = NonNullable<SchedulerSchema["context"]["liveEdit"]>
type LiveTarget = Pick<LiveEdit, "start" | "end" | "allDay" | "resourceId"> & { eventId: string | null }

/** No `canDropEvent` predicate means every position is allowed. */
function isDropAllowed(prop: PropFn<SchedulerSchema>, live: LiveTarget) {
  const canDrop = prop("canDropEvent")
  if (!canDrop) return true
  const event = findEvent(prop("events"), live.eventId ?? undefined)
  if (!event) return true
  return canDrop({
    event,
    newStart: live.start,
    newEnd: live.end,
    allDay: live.allDay,
    delta: getDropDelta(event.start, live.start),
    resource: getLiveResource(prop, live),
  })
}

/** The resource under the gesture: the lane a timeline drag is over, or else the event's own */
function getLiveResource(prop: PropFn<SchedulerSchema>, live: LiveTarget) {
  const resources = prop("resources")
  if (live.resourceId) return resources.find((resource) => resource.id === live.resourceId)
  return findResource(resources, findEvent(prop("events"), live.eventId ?? undefined))
}

/* -----------------------------------------------------------------------------
 * Tracks: the day columns of the time grid, or the lanes of the timeline
 * -----------------------------------------------------------------------------*/

/** A day column or a timeline lane, as numbers the range rules can edit */
function createTrack({ prop, computed }: Pick<Params<SchedulerSchema>, "prop" | "computed">, el: HTMLElement | null) {
  if (!el) return null
  const slotInterval = prop("slotInterval")
  if (dom.isTimelineTrack(el)) {
    const range = computed("visibleRange")
    return createLaneTrack(el, { range, timeZone: prop("timeZone"), slotInterval, rtl: prop("dir") === "rtl" })
  }
  return createColumnTrack(el, { dayStartHour: prop("dayStartHour"), dayEndHour: prop("dayEndHour"), slotInterval })
}

/** The day under a point: the all-day cell, or the column */
function dayAtPoint(scope: Scope, point: { x: number; y: number }, resourceId: string | undefined) {
  const date = dom.getAllDayCellDateAt(scope, point) ?? dom.getTrackElAt(scope, point, resourceId)?.dataset.date
  return date ? startOfDay(parseDateTime(date)) : null
}

/* -----------------------------------------------------------------------------
 * Announcements: screen readers hear what an edit did
 * -----------------------------------------------------------------------------*/

function announce(params: Params<SchedulerSchema>, getMessage: (t: Required<SchedulerTranslations>) => string) {
  const translations = mergeWithDefault(defaultTranslations, params.prop("translations"))
  params.refs.get("liveRegion")?.announce(getMessage(translations))
}

function announceEdit(
  params: Params<SchedulerSchema>,
  type: "eventMoved" | "eventResized",
  event: SchedulerEvent,
  range: Pick<LiveEdit, "start" | "end" | "allDay" | "resourceId">,
) {
  const { prop, computed } = params
  const timeZone = prop("timeZone")
  const { longDate, time } = computed("formatters")
  const day = (date: CalendarDateTime) => longDate.format(date.toDate(timeZone))
  const at = (date: CalendarDateTime) => time.format(date.toDate(timeZone))

  const when = range.allDay
    ? getDaysBetween(range.start, range.end) > 0
      ? `${day(range.start)} – ${day(range.end)}`
      : day(range.start)
    : `${day(range.start)}, ${at(range.start)} – ${at(range.end)}`
  // the resource is said only when the edit changed it
  const resource =
    range.resourceId !== event.resourceId
      ? prop("resources").find((resource) => resource.id === range.resourceId)
      : undefined

  announce(params, (t) => t[type]({ event, when, resource }))
}
