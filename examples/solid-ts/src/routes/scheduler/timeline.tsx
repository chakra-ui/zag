import * as scheduler from "@zag-js/scheduler"
import { schedulerAnchor, schedulerResourceEvents, schedulerResources } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/scheduler.css"

export default function Page() {
  const [events, setEvents] = createSignal(schedulerResourceEvents)

  const id = createUniqueId()
  const service = useMachine(scheduler.machine, (): scheduler.Props => ({
    id,
    defaultView: "timeline",
    resources: schedulerResources,
    defaultDate: schedulerAnchor,
    events: events(),
    onEventDrop(details) {
      setEvents((prev) =>
        prev.map((event) =>
          event.id === details.event.id
            ? { ...event, start: details.newStart, end: details.newEnd, resourceId: details.resource?.id }
            : event,
        ),
      )
    },
    onEventResize(details) {
      setEvents((prev) =>
        prev.map((event) =>
          event.id === details.event.id ? { ...event, start: details.newStart, end: details.newEnd } : event,
        ),
      )
    },
  }))

  const api = createMemo(() => scheduler.connect(service, normalizeProps))
  const timeline = createMemo(() => api().getTimelineState())

  return (
    <>
      <main class="scheduler">
        <div {...api().getRootProps()}>
          <div {...api().getHeaderProps()}>
            <button {...api().getPreviousTriggerProps()}>‹</button>
            <button {...api().getTodayTriggerProps()}>Today</button>
            <button {...api().getNextTriggerProps()}>›</button>
            <span {...api().getHeaderTitleProps()}>{api().visibleRangeText.formatted}</span>
          </div>

          <div {...api().getTimelineProps()}>
            <div {...api().getTimelineHeaderProps()}>
              <div class="scheduler-timeline-corner" />
              <div class="scheduler-timeline-axis">
                <For keyed={false} each={timeline().slots}>
                  {(slot) => <div {...api().getTimelineSlotProps({ slot: slot() })}>{slot().label}</div>}
                </For>
              </div>
            </div>

            <For keyed={false} each={timeline().rows}>
              {(row) => (
                <div {...api().getTimelineRowProps({ row: row() })}>
                  <div {...api().getTimelineRowHeaderProps({ row: row() })}>{row().title}</div>
                  <div {...api().getTimelineTrackProps({ row: row() })}>
                    <For keyed={false} each={api().getEventsForRow(row())}>
                      {(event) => (
                        <div {...api().getEventProps({ event: event(), layout: "timeline" })}>
                          <div {...api().getEventResizeHandleProps({ event: event(), edge: "start" })} />
                          <span class="scheduler-event-title">{event().title}</span>
                          <div {...api().getEventResizeHandleProps({ event: event(), edge: "end" })} />
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
