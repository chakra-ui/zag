import { DateFormatter } from "@internationalized/date"
import type { Params } from "@zag-js/core"
import { toAsciiDigits } from "@zag-js/utils/date"
import type { DateInputSchema, DateSegment } from "../date-input.types"
import { IncompleteDate } from "./incomplete-date"
import { matchLabel } from "./label-match"
import { getActiveDisplayValue, goToNextSegment, setActiveSegment, setDisplayValue, setEnteredKeys } from "./validity"

const DIGIT_REGEX = /\d/
const LETTER_OR_DIGIT_REGEX = /[\p{L}\p{N}]/u

export function updateSegmentValue(
  ctx: Params<DateInputSchema>,
  segment: DateSegment,
  input: string,
): IncompleteDate | undefined {
  const { context, prop } = ctx
  const type = segment.type as DateSegment["type"]
  const index = context.get("activeIndex")
  const formatter = prop("formatter")
  const enteredKeys = context.get("enteredKeys")
  const placeholderValue = context.get("placeholderValue")

  let dv = getActiveDisplayValue(ctx)
  let next: IncompleteDate | undefined

  switch (type) {
    case "dayPeriod": {
      if (!("hour" in dv.toValue(placeholderValue))) return

      // Get locale-aware AM/PM strings
      const amPmFormatter = new DateFormatter(prop("locale"), { hour: "numeric", hour12: true })
      const amDate = new Date()
      amDate.setHours(0)
      const pmDate = new Date()
      pmDate.setHours(12)

      const am = amPmFormatter.formatToParts(amDate).find((p) => p.type === "dayPeriod")?.value || "AM"
      const pm = amPmFormatter.formatToParts(pmDate).find((p) => p.type === "dayPeriod")?.value || "PM"

      const match = matchLabel({ labels: [am, pm], typed: enteredKeys, input })
      if (!match) break

      next = dv.set("dayPeriod", match.index, placeholderValue)
      setDisplayValue(ctx, index, next)
      setEnteredKeys(ctx, match.done ? "" : match.typed)
      if (match.done) goToNextSegment(ctx)
      break
    }
    case "era": {
      const eras = dv.calendar.getEras()

      // Try to match input against formatted era names
      const eraFormatter = new DateFormatter(prop("locale"), { era: "short", timeZone: "UTC" })
      const labels = eras.map((era) => {
        // Year 2 stays clear of era start dates the formatter disagrees on (e.g. Meiji)
        const eraDate = dv.toValue(placeholderValue).set({ era, year: 2, month: 1, day: 1 }).toDate("UTC")
        return eraFormatter.formatToParts(eraDate).find((p) => p.type === "era")?.value ?? ""
      })

      const match = matchLabel({ labels, typed: enteredKeys, input })
      if (!match) break

      if (enteredKeys === "") ctx.refs.set("eraBeforeTyping", dv.era)
      next = dv.set("era", eras[match.index], placeholderValue)
      setDisplayValue(ctx, index, next)

      setEnteredKeys(ctx, match.done ? "" : match.typed)
      if (!match.done) break

      if (next.calendar.identifier === "gregory" && next.era === "AD") {
        // AD has no era segment
        setActiveSegment(ctx, index, "year")
      } else {
        goToNextSegment(ctx)
      }
      break
    }
    case "day":
    case "hour":
    case "minute":
    case "second":
    case "month":
    case "year": {
      // Such as "1/" for January, when "1" could still become "12"
      if (!LETTER_OR_DIGIT_REGEX.test(input)) {
        if (enteredKeys === "" || segment.isPlaceholder) return
        setEnteredKeys(ctx, "")
        goToNextSegment(ctx)
        return dv
      }

      input = toAsciiDigits(input, prop("locale"))
      if (!DIGIT_REGEX.test(input)) return

      let newValue = toAsciiDigits(enteredKeys, prop("locale")) + input
      let numberValue = Number.parseInt(newValue)
      let segmentValue = numberValue
      let allowsZero = segment.minValue === 0

      if (segment.type === "hour" && formatter.resolvedOptions().hour12) {
        switch (formatter.resolvedOptions().hourCycle) {
          case "h11":
            if (numberValue > 11) {
              segmentValue = Number.parseInt(input)
            }
            break
          case "h12":
            allowsZero = false
            if (numberValue > 12) {
              segmentValue = Number.parseInt(input)
            }
            break
        }

        if (segment.value !== undefined && segment.value >= 12 && numberValue > 1) {
          numberValue += 12
        }
      } else if (segment.maxValue !== undefined && numberValue > segment.maxValue) {
        segmentValue = Number.parseInt(input)
      }

      if (isNaN(numberValue)) {
        return
      }

      const shouldSetValue = segmentValue !== 0 || allowsZero
      if (shouldSetValue) {
        dv = dv.set(type, segmentValue, placeholderValue)
        next = dv
        setDisplayValue(ctx, index, dv)
      }

      if (
        segment.maxValue !== undefined &&
        (Number(numberValue + "0") > segment.maxValue || newValue.length >= String(segment.maxValue).length)
      ) {
        setEnteredKeys(ctx, "")
        if (shouldSetValue) {
          goToNextSegment(ctx)
        }
      } else {
        setEnteredKeys(ctx, newValue)
      }
      break
    }
  }

  return next
}
