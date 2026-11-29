import type { Required } from "@zag-js/types"
import type { SchedulerTranslations } from "./scheduler.types"

export const defaultTranslations: Required<SchedulerTranslations> = {
  previousTriggerLabel: "Previous",
  nextTriggerLabel: "Next",
  todayTriggerLabel: "Today",
  viewSelectLabel: "Calendar view",
  viewText: {
    day: "Day",
    week: "Week",
    month: "Month",
    year: "Year",
    agenda: "Agenda",
    timeline: "Timeline",
  },
  eventMoved: ({ event, when, resource }) => `${event.title} moved to ${when}${resource ? `, ${resource.title}` : ""}`,
  eventResized: ({ event, when }) => `${event.title} now ${when}`,
  eventEditCancelled: (event) => `${event.title} put back`,
}
