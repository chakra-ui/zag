import {
  isSameDay,
  isToday,
  isWeekend,
  now,
  startOfMonth,
  toCalendarDate,
  toCalendarDateTime,
  type CalendarDateTime,
} from "@internationalized/date"
import type { Service } from "@zag-js/core"
import { getMonthDays, getMonthNames, getWeekDays } from "@zag-js/utils/date"
import {
  dataAttr,
  getEventKey,
  getEventPoint,
  getEventTarget,
  isComposingEvent,
  isEditableElement,
  isLeftClick,
} from "@zag-js/dom-query"
import { mergeWithDefault } from "@zag-js/utils/object"
import type { EventKeyMap, NormalizeProps, PropTypes, Style } from "@zag-js/types"
import { parts } from "./scheduler.anatomy"
import * as dom from "./scheduler.dom"
import { defaultTranslations } from "./scheduler.translations"
import type {
  DayColumnProps,
  RootState,
  SchedulerApi,
  SchedulerEvent,
  SchedulerResource,
  SchedulerPayload,
  SchedulerSchema,
  ViewItemProps,
  VisibleRangeText,
  WeekDay,
} from "./scheduler.types"
import { drawRange, isRangeOverlapping, stackRanges, type RangeLane } from "@zag-js/utils/range"
import { formatDuration, getToday, getVisibleDays, toMinuteRange, type TimeRange } from "./utils/date"
import {
  UNPLACED_POSITION,
  findEvent,
  getAgendaGroups,
  getAllDayLayout,
  getColumns,
  getDayPlacement,
  getEventLayout,
  getTimePercent,
  getTimeRangeBounds,
  getVisibleEvents,
  groupEventsByDay,
} from "./utils/layout"
import { expandRecurringEvents } from "./utils/rrule"
import { createColumnTrack, createTimelineLayout, fromTrackRange, getDragState, toTimelineRange } from "./utils/track"

const FOCUS_DATE_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Enter", " "])

export function connect<T extends PropTypes, E extends SchedulerPayload = SchedulerPayload>(
  service: Service<SchedulerSchema<E>>,
  normalize: NormalizeProps<T>,
): SchedulerApi<T, E> {
  const { state, send, context, prop, computed, scope } = service

  const locale = prop("locale")
  const timeZone = prop("timeZone")
  const startOfWeekProp = prop("startOfWeek")
  const dayStartHour = prop("dayStartHour")
  const dayEndHour = prop("dayEndHour")
  const dir = prop("dir")

  const view = context.get("view")
  const date = context.get("date")
  const visibleRange = computed("visibleRange")

  const focusedEventId = context.get("focusedEventId")
  const focusedDate = context.get("focusedDate")
  const selectedEventId = context.get("selectedEventId")

  // one edit at a time: drawing a slot, or moving or resizing an event
  const liveEdit = state.matches("editing") ? context.get("liveEdit") : null
  const liveDrag = liveEdit?.eventId ? { ...liveEdit, eventId: liveEdit.eventId } : null
  const liveSlot = liveEdit?.type === "draw" ? liveEdit : null
  const dragEventId = liveDrag?.eventId

  // an event only looks dragged once the pointer has moved it, so a click stays a click
  const isDragging = liveEdit?.type === "move" && liveEdit.moved
  const isSelectingSlot = !!liveSlot
  const isResizing = (liveEdit?.type === "resize-start" || liveEdit?.type === "resize-end") && liveEdit.moved

  const events = expandRecurringEvents({
    events: prop("events"),
    // `visibleRange.end` is midnight starting the last day, so expansion must run past it
    range: { start: visibleRange.start, end: visibleRange.end.add({ days: 1 }) },
    limit: prop("maxRecurrenceInstances"),
    expander: prop("expandRecurrence"),
  })
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  const visibleEvents = getVisibleEvents(events, visibleRange)

  const eventPositions = getEventLayout({ events: visibleEvents, dayStartHour, dayEndHour })

  const eventsById = new Map(events.map((e) => [e.id, e]))
  const eventsByDayKey = groupEventsByDay(visibleEvents)
  // an event that needs more than one column overlaps another in its resource
  const conflictIds = new Set<string>()
  for (const [id, position] of eventPositions) if (position.totalColumns > 1) conflictIds.add(id)

  const today = getToday(timeZone)

  const visibleDays = getVisibleDays({
    range: visibleRange,
    workWeekOnly: !!prop("workWeekOnly") && view === "week",
    workWeekDays: prop("workWeekDays"),
  })

  const resources = prop("resources")
  const isGroupedByResource = prop("groupBy") === "resource" && resources.length > 0
  const columns = getColumns({ days: visibleDays, resources, isGroupedByResource })

  const draggedResourceId = findEvent(prop("events"), dragEventId)?.resourceId

  /** A column only shows drag overlays for the lane the dragged event belongs to. */
  const ownsDraggedEvent = (resource?: { id: string }) => !resource || resource.id === draggedResourceId

  const formatters = computed("formatters")

  // the consumer calls this once per cell, so pack each row of days only once
  const allDayCache = new Map<string, ReturnType<typeof getAllDayLayout<E>>>()
  const allDayLayout = (days: CalendarDateTime[]) => {
    const key = days.length ? `${days[0]!.toString()}/${days.length}` : "empty"
    let layout = allDayCache.get(key)
    if (!layout) {
      layout = getAllDayLayout<E>({
        events: visibleEvents,
        days,
        live: liveDrag,
        maxRows: prop("maxAllDayRows"),
      })
      allDayCache.set(key, layout)
    }
    return layout
  }

  // overlapping events in a timeline lane stack into rows; packed on first use, so other views pay nothing
  let timelineLanes: Map<string, RangeLane> | undefined
  const getTimelineLane = (event: SchedulerEvent<E>) => {
    timelineLanes ??= stackRanges(
      visibleEvents.map((other) => ({ id: other.id, track: other.resourceId, ...toTimelineRange(other, timeZone) })),
    )
    return timelineLanes.get(event.id)
  }

  const timeline = createTimelineLayout({
    range: visibleRange,
    resources,
    days: visibleDays,
    timeZone,
    formatSlotLabel: (d) => formatters.weekDayShort.format(d),
  })

  const dayCellLabels = computed("dayCellLabels")

  const hourRange = computed("hourRange")

  const startText = formatters.range.format(visibleRange.start.toDate(timeZone))
  const endText = formatters.range.format(visibleRange.end.toDate(timeZone))
  const visibleRangeText: VisibleRangeText = {
    start: startText,
    end: endText,
    formatted: startText === endText ? startText : `${startText} – ${endText}`,
  }

  const dragState = getDragState({
    isDragging,
    isResizing,
    liveDrag,
    snapshot: liveDrag?.origin ?? null,
    eventsById,
  })

  const selectedSlot = context.get("selectedSlot")
  const activeSlot = liveSlot ?? selectedSlot

  // a drag preview, its origin, or the selected slot, placed in its day column when there's a range to show
  function getOverlayProps(
    part: (typeof parts)[keyof typeof parts],
    range: TimeRange | false | null,
    vars: Record<string, string | undefined>,
    attrs: Record<string, unknown> = {},
  ) {
    const bounds = range ? getTimeRangeBounds({ ...range, dayStartHour, dayEndHour }) : {}
    return normalize.element({
      ...part.attrs(scope.id),
      ...attrs,
      hidden: !range,
      style: { position: "absolute", ...bounds, ...vars },
    })
  }

  function getRootState(): RootState {
    return { view, dragging: isDragging, resizing: isResizing, selectingSlot: isSelectingSlot }
  }

  return {
    view,
    date,
    today,
    visibleRange,
    visibleRangeText,
    visibleDays,
    columns,
    resources,
    getTimelineState: timeline.getState,
    getAllDaySegments(days = visibleDays) {
      return allDayLayout(days).segments
    },
    getAllDayOverflow(days = visibleDays) {
      return allDayLayout(days).overflow
    },
    formatTime(d) {
      return formatters.time.format(d.toDate(timeZone))
    },
    formatTimeRange(s, e) {
      return `${formatters.time.format(s.toDate(timeZone))} – ${formatters.time.format(e.toDate(timeZone))}`
    },
    formatLongDate(d) {
      return formatters.longDate.format(d.toDate(timeZone))
    },
    formatDuration,
    formatWeekDay(d, style = "short") {
      const key = style === "short" ? "weekDayShort" : style === "long" ? "weekDayLong" : "weekDayNarrow"
      return formatters[key].format(d.toDate(timeZone))
    },
    getWeekDays() {
      return getWeekDays(visibleRange.start, startOfWeekProp, timeZone, locale) as WeekDay[]
    },
    hourRange,
    events,
    visibleEvents,
    getAgendaGroups() {
      return getAgendaGroups(visibleEvents)
    },
    isDragging,
    isSelectingSlot,
    isResizing,

    setView(view) {
      send({ type: "VIEW.SET", view })
    },
    setDate(date) {
      send({ type: "DATE.SET", date })
    },
    goToToday() {
      send({ type: "GOTO.TODAY" })
    },
    goToNext() {
      send({ type: "GOTO.NEXT" })
    },
    goToPrevious() {
      send({ type: "GOTO.PREV" })
    },
    clearSelectedSlot() {
      context.set("selectedSlot", null)
    },

    selectedSlot,
    dragState,

    focusedDate,
    setFocusedDate(date) {
      send({ type: "FOCUS_DATE.SET", date })
    },
    clearFocusedDate() {
      send({ type: "FOCUS_DATE.CLEAR" })
    },

    getEventById(id) {
      return eventsById.get(id)
    },

    getTimePercent(date) {
      return getTimePercent({ date, dayStartHour, dayEndHour })
    },

    getMonthName(d) {
      return formatters.month.format(d.toDate(timeZone))
    },
    getViewText(view) {
      return translations.viewText[view] ?? view
    },
    getMonthNames() {
      return getMonthNames(locale, "long", date)
    },
    getMonthGrid(ref = date) {
      // always 6 rows (as Google/Apple do); short months fill with trailing days
      return getMonthDays(startOfMonth(ref), locale, 6, startOfWeekProp)
    },

    getDragPreviewProps({ date, resource }) {
      // a date is shared across resource columns, and an all-day gesture moves its own bar
      const active = !!dragState && !dragState.allDay && isSameDay(dragState.start, date) && ownsDraggedEvent(resource)
      return getOverlayProps(parts.dragGhost, active && dragState, { "--event-color": dragState?.event.color })
    },

    getDragOriginProps({ date, resource }) {
      const active =
        !!dragState && !dragState.event.allDay && isSameDay(dragState.origin.start, date) && ownsDraggedEvent(resource)
      return getOverlayProps(parts.dragOrigin, active && dragState.origin, { "--event-color": dragState?.event.color })
    },

    getSelectedSlotProps({ date }) {
      const active = !!activeSlot && isSameDay(activeSlot.start, date)
      return getOverlayProps(
        parts.slotHighlight,
        active && activeSlot,
        {},
        {
          "data-active": dataAttr(active),
          "data-pending": dataAttr(!!liveSlot),
        },
      )
    },

    getEventState({ event }) {
      const { id } = event
      const draggingThis = isDragging && dragEventId === id
      const resizingThis = isResizing && dragEventId === id
      const focused = focusedEventId === id
      const selected = selectedEventId === id
      const conflict = conflictIds.has(id)
      const invalid = (draggingThis || resizingThis) && !!liveDrag?.invalid
      return { dragging: draggingThis, resizing: resizingThis, focused, selected, conflict, invalid }
    },

    getEventPosition(event) {
      const basePos = eventPositions.get(event.id) ?? UNPLACED_POSITION

      if (isResizing && dragEventId === event.id && liveDrag) {
        const { top, height } = getDayPlacement({ ...liveDrag, dayStartHour, dayEndHour })
        // a zero-height box would be invisible mid-resize
        return { ...basePos, top, height: Math.max(0.005, height) }
      }

      return basePos
    },

    getEventsForDay(date) {
      return eventsByDayKey.get(toCalendarDate(date).toString()) ?? []
    },

    getEventsForColumn(column) {
      const dayEvents = eventsByDayKey.get(toCalendarDate(column.date).toString()) ?? []
      if (!column.resource) return dayEvents
      return dayEvents.filter((event) => event.resourceId === column.resource!.id)
    },

    getEventsForSlot(start, end) {
      const events = eventsByDayKey.get(toCalendarDate(start).toString()) ?? []
      const slot = toMinuteRange({ start, end })
      return events.filter((event) => isRangeOverlapping(toMinuteRange(event), slot))
    },

    hasConflict(event) {
      return conflictIds.has(event.id)
    },

    getEventEl(eventId) {
      return dom.getEventEl(scope, eventId)
    },

    getSelectedSlotEl() {
      return scope.query(`${scope.selector(parts.slotHighlight)}[data-active]`)
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        id: dom.getRootId(scope),
        tabIndex: 0,
        dir,
        "data-view": rootState.view,
        "data-dragging": dataAttr(rootState.dragging),
        "data-resizing": dataAttr(rootState.resizing),
        "data-selecting-slot": dataAttr(rootState.selectingSlot),
        "data-drop-invalid": dataAttr(!!liveDrag?.invalid),
        style: {
          "--scheduler-visible-days": visibleDays.length,
          "--scheduler-day-count": visibleDays.length,
          "--scheduler-columns": columns.length,
          "--scheduler-hour-count": hourRange.end - hourRange.start,
        },
        onKeyDown(e) {
          if (e.defaultPrevented) return
          if (isComposingEvent(e)) return
          if (isEditableElement(getEventTarget(e))) return
          const key = getEventKey(e)
          switch (key) {
            case "Escape":
              send({ type: "ESCAPE" })
              return
            case "t":
            case "T":
              send({ type: "GOTO.TODAY" })
              e.preventDefault()
              return
            case "d":
            case "D":
              send({ type: "VIEW.SET", view: "day" })
              e.preventDefault()
              return
            case "w":
            case "W":
              send({ type: "VIEW.SET", view: "week" })
              e.preventDefault()
              return
            case "m":
            case "M":
              send({ type: "VIEW.SET", view: "month" })
              e.preventDefault()
              return
            case "y":
            case "Y":
              send({ type: "VIEW.SET", view: "year" })
              e.preventDefault()
              return
          }
        },
      })
    },

    getHeaderProps() {
      return normalize.element({
        ...parts.header.attrs(scope.id),
      })
    },

    getHeaderTitleProps() {
      return normalize.element({
        ...parts.headerTitle.attrs(scope.id),
        "aria-live": "polite",
      })
    },

    getPreviousTriggerProps() {
      return normalize.button({
        ...parts.previousTrigger.attrs(scope.id),
        type: "button",
        "aria-label": translations.previousTriggerLabel,
        onClick() {
          send({ type: "GOTO.PREV" })
        },
      })
    },

    getNextTriggerProps() {
      return normalize.button({
        ...parts.nextTrigger.attrs(scope.id),
        type: "button",
        "aria-label": translations.nextTriggerLabel,
        onClick() {
          send({ type: "GOTO.NEXT" })
        },
      })
    },

    getTodayTriggerProps() {
      return normalize.button({
        ...parts.todayTrigger.attrs(scope.id),
        type: "button",
        "aria-label": translations.todayTriggerLabel,
        onClick() {
          send({ type: "GOTO.TODAY" })
        },
      })
    },

    getViewSelectProps() {
      return normalize.element({
        ...parts.viewSelect.attrs(scope.id),
        role: "toolbar",
        "aria-label": translations.viewSelectLabel,
      })
    },

    getViewItemProps(props: ViewItemProps) {
      const isActive = view === props.view
      return normalize.button({
        ...parts.viewItem.attrs(scope.id),
        type: "button",
        "aria-pressed": isActive,
        "data-active": dataAttr(isActive),
        "data-view": props.view,
        onClick() {
          send({ type: "VIEW.SET", view: props.view })
        },
      })
    },

    getColumnHeadersProps() {
      return normalize.element({
        ...parts.columnHeaders.attrs(scope.id),
        id: dom.getColumnHeadersId(scope),
        role: "row",
      })
    },

    getColumnHeaderProps(props: DayColumnProps) {
      const { date, resource } = props
      const dayState = this.getDayColumnState({ date })
      return normalize.element({
        ...parts.columnHeader.attrs(scope.id),
        role: "columnheader",
        "data-date": date.toString(),
        "data-resource": resource?.id,
        "data-disabled": dataAttr(resource?.disabled),
        style: resource?.color ? ({ "--resource-color": resource.color } as any) : undefined,
        "data-today": dataAttr(dayState.today),
        "data-weekend": dataAttr(dayState.weekend),
      })
    },

    getGridProps() {
      return normalize.element({
        ...parts.grid.attrs(scope.id),
        id: dom.getGridId(scope),
        role: "grid",
        "aria-colcount": visibleDays.length,
        "aria-label": visibleRangeText.formatted,
        // the header and all-day rows render outside the grid so they can stick above the scroller
        "aria-owns": [dom.getColumnHeadersId(scope), dom.getAllDayRowId(scope), dom.getGridRowId(scope)].join(" "),
        "data-view": view,
      })
    },

    getTimelineProps() {
      const { rows, slots } = timeline.getState()
      return normalize.element({
        ...parts.timeline.attrs(scope.id),
        role: "grid",
        "aria-colcount": slots.length,
        "aria-rowcount": rows.length,
        "aria-label": visibleRangeText.formatted,
        style: {
          "--scheduler-timeline-slots": slots.length,
          "--scheduler-timeline-rows": rows.length,
        },
      })
    },

    getTimelineHeaderProps() {
      return normalize.element({
        ...parts.timelineHeader.attrs(scope.id),
        role: "row",
      })
    },

    getTimelineSlotProps(props) {
      const { slot } = props
      return normalize.element({
        ...parts.timelineSlot.attrs(scope.id),
        role: "columnheader",
        "data-date": slot.start.toString(),
        "data-today": dataAttr(isToday(slot.start, timeZone)),
        style: { insetInlineStart: `${slot.offset * 100}%`, width: `${slot.size * 100}%` },
      })
    },

    getTimelineRowProps(props) {
      const { row } = props
      return normalize.element({
        ...parts.timelineRow.attrs(scope.id),
        role: "row",
        "data-resource": row.resource?.id,
        "data-disabled": dataAttr(row.resource?.disabled),
        style: row.resource?.color ? ({ "--resource-color": row.resource.color } as any) : undefined,
      })
    },

    getTimelineRowHeaderProps(props) {
      const { row } = props
      return normalize.element({
        ...parts.timelineRowHeader.attrs(scope.id),
        role: "rowheader",
        "data-resource": row.resource?.id,
      })
    },

    getTimelineTrackProps(props) {
      const { row } = props
      return normalize.element({
        ...parts.timelineTrack.attrs(scope.id),
        role: "gridcell",
        "data-resource": row.resource?.id,
        "data-disabled": dataAttr(row.resource?.disabled),
        style: { position: "relative", userSelect: "none" },
      })
    },

    getEventsForRow(row) {
      if (!row.resource) return visibleEvents
      // a timeline drag carries its event to the lane under the pointer
      const movingId = isDragging ? liveDrag?.resourceId && liveDrag.eventId : undefined
      return visibleEvents.filter((event) => {
        const resourceId = event.id === movingId ? liveDrag!.resourceId : event.resourceId
        return resourceId === row.resource!.id
      })
    },

    getGridRowProps() {
      return normalize.element({
        ...parts.gridRow.attrs(scope.id),
        id: dom.getGridRowId(scope),
        role: "row",
      })
    },

    getAllDayRowProps() {
      return normalize.element({
        ...parts.allDayRow.attrs(scope.id),
        id: dom.getAllDayRowId(scope),
        role: "row",
        // the row has to grow with the stack, or bars past the first level escape it
        style: { "--scheduler-all-day-rows": Math.max(1, allDayLayout(visibleDays).rows) },
      })
    },

    getAllDayLabelProps() {
      return normalize.element({
        ...parts.allDayLabel.attrs(scope.id),
        "aria-hidden": "true",
      })
    },

    getTimeGutterProps() {
      return normalize.element({
        ...parts.timeGutter.attrs(scope.id),
        role: "rowheader",
      })
    },

    getHourLabelProps(props) {
      return normalize.element({
        ...parts.hourLabel.attrs(scope.id),
        "data-hour": props.hour.value,
        style: { top: `${props.hour.percent * 100}%` },
      })
    },

    getHourLineProps(props) {
      return normalize.element({
        ...parts.hourLine.attrs(scope.id),
        "aria-hidden": "true",
        "data-hour": props.hour.value,
        style: { top: `${props.hour.percent * 100}%` },
      })
    },

    getTimeSlotProps(props) {
      const key = `${props.start.toString()}:${props.end.toString()}`
      return normalize.element({
        ...parts.timeSlot.attrs(scope.id),
        id: dom.getTimeSlotId(scope, key),
        role: "gridcell",
        onPointerDown(event) {
          if (!isLeftClick(event)) return
          const point = getEventPoint(event)
          send({ type: "SLOT.POINTER_DOWN", start: props.start, end: props.end, point, pointerId: event.pointerId })
        },
      })
    },

    getDayColumnState({ date }) {
      // the preview follows the pointer's region, the origin follows where the event started
      const inGrid = !!dragState && !dragState.allDay
      return {
        today: isToday(date, timeZone),
        weekend: isWeekend(date, locale),
        dragOver: !!liveDrag && !liveDrag.allDay && isDragging && isSameDay(liveDrag.start, date),
        hasDragPreview: inGrid && isSameDay(dragState!.start, date),
        hasDragOrigin: !!dragState && !dragState.event.allDay && isSameDay(dragState.origin.start, date),
        hasSelectedSlot: !!activeSlot && isSameDay(activeSlot.start, date),
      }
    },

    getDayColumnProps(props) {
      const { date, resource } = props
      const key = resource ? `${date.toString()}:${resource.id}` : date.toString()
      const dayState = this.getDayColumnState({ date })
      // the slot under the pointer, a click's worth from where it was pressed
      const slotFromClientY = (columnEl: HTMLElement, clientY: number) => {
        const track = createColumnTrack(columnEl, { dayStartHour, dayEndHour, slotInterval: prop("slotInterval") })
        const value = track.valueAt({ x: 0, y: clientY })
        const { range } = drawRange(value, value, track.rules)
        return fromTrackRange(track, range, { start: date, end: date })
      }

      return normalize.element({
        ...parts.dayColumn.attrs(scope.id),
        id: dom.getDayColumnId(scope, key),
        role: "gridcell",
        "data-date": date.toString(),
        "data-resource": resource?.id,
        "data-disabled": dataAttr(resource?.disabled),
        "data-today": dataAttr(dayState.today),
        "data-weekend": dataAttr(dayState.weekend),
        "data-drop-target": dataAttr(dayState.dragOver),
        style: {
          userSelect: "none",
          ...(resource?.color ? { "--resource-color": resource.color } : {}),
        },
        onPointerDown(event) {
          if (!isLeftClick(event)) return
          if (resource?.disabled) return
          const target = getEventTarget<HTMLElement>(event)
          if (!target || target.closest(scope.selector(parts.event))) return
          const { start, end } = slotFromClientY(event.currentTarget, event.clientY)
          send({
            type: "SLOT.POINTER_DOWN",
            start,
            end,
            resource,
            point: getEventPoint(event),
            pointerId: event.pointerId,
          })
        },
        onDoubleClick(event) {
          const target = getEventTarget<HTMLElement>(event)
          if (!target || target.closest(scope.selector(parts.event))) return
          const { start, end } = slotFromClientY(event.currentTarget, event.clientY)
          prop("onSlotDoubleClick")?.({ start, end, allDay: false, resource })
        },
        onDragOver(event) {
          // only claim the drop when the consumer opted in, so unrelated drags fall through
          if (!prop("onEventReceive") || resource?.disabled) return
          event.preventDefault()
        },
        onDrop(event) {
          const onReceive = prop("onEventReceive")
          if (!onReceive || resource?.disabled) return
          event.preventDefault()
          const format = prop("dataTransferFormat") ?? "text/plain"
          const data = event.dataTransfer?.getData(format) ?? ""
          const { start, end } = slotFromClientY(event.currentTarget, event.clientY)
          onReceive({ start, end, allDay: false, resource: resource as SchedulerResource<E> | undefined, data })
        },
      })
    },

    getDayCellProps(props) {
      const { date, referenceDate = date, allDay = false } = props
      const key = date.toString()
      const outside = !allDay && (date.month !== referenceDate.month || date.year !== referenceDate.year)
      const todayCell = isToday(date, timeZone)
      const weekend = isWeekend(date, locale)
      const selected = !!context.get("selectedSlot") && isSameDay(date, context.get("selectedSlot")!.start)
      const dropTarget = allDay && !!dragState?.allDay && isSameDay(dragState.start, date)
      const start = date
      const end = date.add({ days: 1 })
      return normalize.element({
        ...parts.dayCell.attrs(scope.id),
        id: dom.getDayCellId(scope, key),
        role: "gridcell",
        "data-date": key,
        "data-today": dataAttr(todayCell),
        "data-outside": dataAttr(outside),
        "data-weekend": dataAttr(weekend),
        "data-selected": dataAttr(selected),
        "data-all-day": dataAttr(allDay),
        "data-drop-target": dataAttr(dropTarget),
        "aria-current": todayCell ? "date" : undefined,
        "aria-selected": selected || undefined,
        onDragOver(event) {
          if (!allDay || !prop("onEventReceive")) return
          event.preventDefault()
        },
        onDrop(event) {
          const onReceive = prop("onEventReceive")
          if (!allDay || !onReceive) return
          event.preventDefault()
          const format = prop("dataTransferFormat") ?? "text/plain"
          // an all-day cell has no time axis, so the drop is the whole day, `end` inclusive
          onReceive({
            start: date,
            end: date,
            allDay: true,
            data: event.dataTransfer?.getData(format) ?? "",
          })
        },
        onClick(event) {
          if (!isLeftClick(event)) return
          context.set("selectedSlot", { start, end })
          prop("onSlotSelect")?.({ start, end, allDay: true, action: "click" })
        },
        onDoubleClick() {
          prop("onSlotDoubleClick")?.({ start, end, allDay: true })
        },
      })
    },

    getDayCellTriggerProps(props) {
      const { date, referenceDate } = props
      const tabTarget = focusedDate ?? context.get("date")
      const focused = isSameDay(date, tabTarget)
      const todayCell = isToday(date, timeZone)
      const inMonth = referenceDate ? date.month === referenceDate.month && date.year === referenceDate.year : undefined
      const dateKey = toCalendarDate(date).toString()
      const events = eventsByDayKey.get(dateKey) ?? []
      // cached (see `computed.dayCellLabels`) to avoid N format() calls per render
      const dateLabel = dayCellLabels.get(dateKey) ?? formatters.longDate.format(date.toDate(timeZone))
      const parts_: string[] = [dateLabel]
      if (todayCell) parts_.push(translations.todayTriggerLabel)
      if (events.length > 0) parts_.push(`${events.length} ${events.length === 1 ? "event" : "events"}`)
      return normalize.element({
        ...parts.dayCellTrigger.attrs(scope.id),
        role: "button",
        tabIndex: focused ? 0 : -1,
        "aria-label": parts_.join(", "),
        "data-date": date.toString(),
        "data-focus": dataAttr(focused),
        "data-in-month": inMonth === undefined ? undefined : dataAttr(inMonth),
        onClick(event) {
          if (event.defaultPrevented) return
          send({ type: "FOCUS_DATE.SET", date })
          prop("onDayActivate")?.({ date })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (isComposingEvent(event)) return
          const key = getEventKey(event)
          if (FOCUS_DATE_KEYS.has(key)) {
            event.preventDefault()
            send({ type: "FOCUS_DATE.KEYDOWN", key })
          }
        },
      })
    },

    getMonthGridProps(props) {
      const { date } = props
      return normalize.element({
        ...parts.monthGrid.attrs(scope.id),
        role: "grid",
        "aria-label": `${formatters.month.format(date.toDate(timeZone))} ${date.year}`,
      })
    },

    getWeekRowProps() {
      return normalize.element({
        ...parts.weekRow.attrs(scope.id),
        role: "row",
      })
    },

    getWeekdayHeaderRowProps() {
      return normalize.element({
        ...parts.weekdayHeaderRow.attrs(scope.id),
        role: "row",
      })
    },

    getWeekdayHeaderCellProps(props) {
      const { day } = props
      return normalize.element({
        ...parts.weekdayHeaderCell.attrs(scope.id),
        role: "columnheader",
        "aria-label": day.long,
      })
    },

    getEventProps(props) {
      const { event, layout = "grid", segment } = props
      const evtState = this.getEventState(props)
      const bar = layout === "all-day" ? segment : undefined
      const base: Style = { userSelect: "none", "--event-color": event.color } as Style

      const getStyle = (): Style => {
        // a bar overflows out of its starting cell, so the row keeps a valid `row` > `gridcell`
        if (bar) {
          const width = `calc(${bar.span} * 100% + ${bar.span - 1}px)`
          const top = `calc(${bar.level} * var(--scheduler-all-day-bar-height, 19px))`
          return { ...base, position: "absolute", insetInlineStart: 0, width, top }
        }
        if (layout === "timeline") {
          // runs across the range; a dragged or resized event shows where the edit would put it
          const live = liveDrag?.eventId === event.id ? liveDrag : null
          const span = timeline.getSpan(live ?? event)
          const lane = getTimelineLane(event)
          if (!span) return base
          return {
            ...base,
            position: "absolute",
            insetInlineStart: `${span.offset * 100}%`,
            width: `${span.size * 100}%`,
            "--scheduler-event-lane": lane?.lane ?? 0,
            "--scheduler-event-lanes": lane?.lanes ?? 1,
          }
        }
        if (event.allDay || layout === "list") return base
        const pos = this.getEventPosition(event)
        return {
          ...base,
          position: "absolute",
          top: `${pos.top * 100}%`,
          height: `${pos.height * 100}%`,
          insetInlineStart: `${pos.left * 100}%`,
          insetInlineEnd: `${(1 - pos.left - pos.width) * 100}%`,
        }
      }

      return normalize.element({
        ...parts.event.attrs(scope.id),
        id: dom.getEventId(scope, event.id),
        role: "button",
        tabIndex: 0,
        "data-event-id": event.id,
        "data-layout": layout,
        "data-dragging": dataAttr(evtState.dragging),
        "data-resizing": dataAttr(evtState.resizing),
        "data-focused": dataAttr(evtState.focused),
        "data-selected": dataAttr(evtState.selected),
        "data-conflict": dataAttr(evtState.conflict),
        "data-invalid": dataAttr(evtState.invalid),
        "data-disabled": dataAttr(!!event.disabled),
        "data-all-day": dataAttr(!!event.allDay),
        // a bar clipped by the visible range has no grabbable edge on that side
        "data-clip-start": dataAttr(!!bar && !bar.isStart),
        "data-clip-end": dataAttr(!!bar && !bar.isEnd),
        style: getStyle(),
        onClick(e) {
          e.stopPropagation()
          send({ type: "EVENT.CLICK", eventId: event.id })
        },
        onFocus() {
          send({ type: "EVENT.FOCUS", eventId: event.id })
        },
        onBlur() {
          send({ type: "EVENT.BLUR", eventId: event.id })
        },
        onPointerDown(e) {
          if (!isLeftClick(e) || event.disabled) return
          e.stopPropagation()
          const point = getEventPoint(e)
          send({ type: "EVENT.POINTER_DOWN", eventId: event.id, point, pointerId: e.pointerId })
        },
        onKeyDown(e) {
          if (e.defaultPrevented) return
          if (isComposingEvent(e)) return
          // on the timeline, arrows move the event a slot, Shift resizes it, and Up and Down change resource
          // arrows with a modifier belong to the browser or the app, and Shift with Up or Down to nothing
          const step = (type: "move" | "resize" | "resource", direction: 1 | -1) => {
            if (layout !== "timeline" || e.altKey || e.ctrlKey || e.metaKey) return
            if (type === "resource" && e.shiftKey) return
            send({ type: "EVENT.STEP", eventId: event.id, step: { type, direction } })
          }

          const keyMap: EventKeyMap = {
            Enter() {
              send({ type: "EVENT.CLICK", eventId: event.id })
            },
            Space() {
              send({ type: "EVENT.CLICK", eventId: event.id })
            },
            Escape() {
              send({ type: "ESCAPE" })
            },
            ArrowLeft(e) {
              step(e.shiftKey ? "resize" : "move", -1)
            },
            ArrowRight(e) {
              step(e.shiftKey ? "resize" : "move", 1)
            },
            ArrowUp() {
              step("resource", -1)
            },
            ArrowDown() {
              step("resource", 1)
            },
          }
          const exec = keyMap[getEventKey(e, { dir: prop("dir") })]
          if (exec && (layout === "timeline" || !e.key.startsWith("Arrow"))) {
            e.preventDefault()
            exec(e)
          }
        },
      })
    },

    getEventResizeHandleProps(props) {
      const { event, edge } = props
      return normalize.element({
        ...parts.eventResizeHandle.attrs(scope.id),
        "data-edge": edge,
        "aria-hidden": "true",
        onPointerDown(e) {
          if (!isLeftClick(e) || event.disabled) return
          e.stopPropagation()
          const point = getEventPoint(e)
          send({ type: "RESIZE_HANDLE.POINTER_DOWN", eventId: event.id, edge, point, pointerId: e.pointerId })
        },
      })
    },

    getCurrentTimeIndicatorProps({ date }) {
      // now() is zoned; the scheduler works in wall-clock time
      const currentTime = toCalendarDateTime(now(prop("timeZone")))
      const dayStart = prop("dayStartHour")
      const dayEnd = prop("dayEndHour")
      const hour = currentTime.hour
      const showIndicator = isSameDay(currentTime, date)
      const inRange = showIndicator && hour >= dayStart && hour < dayEnd
      const percent = getTimePercent({ date: currentTime, dayStartHour: dayStart, dayEndHour: dayEnd })
      return normalize.element({
        ...parts.currentTimeIndicator.attrs(scope.id),
        "aria-hidden": "true",
        role: "presentation",
        "data-hidden": dataAttr(!inRange),
        hidden: !inRange || !prop("showCurrentTime") ? true : undefined,
        style: {
          position: "absolute",
          insetInlineStart: "0",
          insetInlineEnd: "0",
          top: `${percent * 100}%`,
        },
      })
    },

    getMoreEventsProps(props) {
      return normalize.button({
        ...parts.moreEvents.attrs(scope.id),
        type: "button",
        "data-date": props.date.toString(),
        "data-count": props.count,
      })
    },

    getAgendaGroupProps(props) {
      return normalize.element({
        ...parts.agendaGroup.attrs(scope.id),
        "data-date": props.date.toString(),
      })
    },

    getAgendaGroupTitleProps(props) {
      return normalize.element({
        ...parts.agendaGroupTitle.attrs(scope.id),
        "data-date": props.date.toString(),
      })
    },
  }
}
