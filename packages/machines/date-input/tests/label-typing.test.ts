// @vitest-environment jsdom

import { CalendarDate, CalendarDateTime, DateFormatter, type DateValue } from "@internationalized/date"
import { afterEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/date-input.connect"
import { machine } from "../src/date-input.machine"
import { matchLabel } from "../src/utils/label-match"

let service: VanillaMachine<any> | undefined

afterEach(() => {
  service?.stop()
  service = undefined
  document.body.innerHTML = ""
  vi.unstubAllGlobals()
})

interface RenderOptions {
  locale: string
  value: DateValue
  type: "dayPeriod" | "era" | "month"
}

async function renderSegment(options: RenderOptions) {
  const { locale, value, type } = options
  const onValueChange = vi.fn()
  const hasTime = "hour" in value
  service = new VanillaMachine(machine, {
    id: "d",
    locale,
    defaultValue: [value],
    granularity: hasTime ? "minute" : "day",
    formatter: hasTime
      ? new DateFormatter(locale, { dateStyle: "short", timeStyle: "short", hour12: true })
      : undefined,
    onValueChange: (details: { value: DateValue[] }) => onValueChange(details.value[0].toString()),
  })
  const getSegments = () => connect(service!.service, normalizeProps).getSegments()
  const control = document.createElement("div")
  spreadProps(control, connect(service.service, normalizeProps).getControlProps())
  const els = getSegments().map((segment) => {
    const el = document.createElement("span")
    spreadProps(el, connect(service!.service, normalizeProps).getSegmentProps({ segment }))
    return el
  })
  control.append(...els)
  document.body.append(control)
  service.start()

  const el = els[getSegments().findIndex((segment) => segment.type === type)]
  el.focus()
  await Promise.resolve()

  return {
    onValueChange,
    getText: () => getSegments().find((segment) => segment.type === type)?.text,
    async type(data: string) {
      el.dispatchEvent(
        new InputEvent("beforeinput", { data, inputType: "insertText", bubbles: true, cancelable: true }),
      )
      await Promise.resolve()
    },
    async startComposition() {
      el.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }))
      await Promise.resolve()
    },
    async previewComposition(data: string) {
      el.dispatchEvent(
        new InputEvent("beforeinput", { data, inputType: "insertCompositionText", bubbles: true, cancelable: true }),
      )
      await Promise.resolve()
    },
    async endComposition(data: string) {
      el.dispatchEvent(new CompositionEvent("compositionend", { data, bubbles: true }))
      await Promise.resolve()
    },
    async pressBackspace() {
      el.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true, cancelable: true }))
      await Promise.resolve()
    },
    async blur() {
      el.blur()
      await Promise.resolve()
    },
  }
}

const morning = new CalendarDateTime(2025, 1, 15, 9, 30)
const evening = new CalendarDateTime(2025, 1, 15, 21, 30)

describe("date-input / typing AM and PM", () => {
  test("picks PM from its second letter when AM starts the same", async () => {
    const segment = await renderSegment({ locale: "tr-TR", value: morning, type: "dayPeriod" })
    await segment.type("ö")
    expect(segment.getText()).toBe("ÖÖ")
    expect(segment.onValueChange).not.toHaveBeenCalled()
    await segment.type("s")
    expect(segment.getText()).toBe("ÖS")
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("2025-01-15T21:30:00")
  })

  test("picks AM from its second letter", async () => {
    const segment = await renderSegment({ locale: "tr-TR", value: evening, type: "dayPeriod" })
    await segment.type("ö")
    await segment.type("ö")
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("2025-01-15T09:30:00")
  })

  test("commits on the first letter when the labels start differently", async () => {
    const segment = await renderSegment({ locale: "en-US", value: morning, type: "dayPeriod" })
    await segment.type("p")
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("2025-01-15T21:30:00")
  })

  test("commits a shared first letter on blur", async () => {
    const segment = await renderSegment({ locale: "tr-TR", value: evening, type: "dayPeriod" })
    await segment.type("ö")
    await segment.blur()
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("2025-01-15T09:30:00")
  })

  test("skips the half-built letters a Korean keyboard sends", async () => {
    const segment = await renderSegment({ locale: "ko-KR", value: morning, type: "dayPeriod" })
    await segment.type("ㅇ")
    await segment.type("오")
    await segment.type("옿")
    await segment.type("오")
    await segment.type("후")
    expect(segment.getText()).toBe("오후")
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("2025-01-15T21:30:00")
  })

  test("takes composed text only once it's confirmed", async () => {
    const segment = await renderSegment({ locale: "ko-KR", value: morning, type: "dayPeriod" })
    await segment.previewComposition("오후")
    expect(segment.getText()).toBe("오전")
    expect(segment.onValueChange).not.toHaveBeenCalled()
    await segment.endComposition("오후")
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("2025-01-15T21:30:00")
  })

  test("keeps AM when a composition is cancelled on Android", async () => {
    vi.stubGlobal("navigator", {
      userAgentData: { platform: "Android", brands: [{ brand: "Chromium", version: "143" }] },
    })
    const segment = await renderSegment({ locale: "ko-KR", value: morning, type: "dayPeriod" })
    await segment.previewComposition("오후")
    await segment.previewComposition("")
    await segment.endComposition("")
    await segment.blur()
    expect(segment.onValueChange).not.toHaveBeenCalled()
  })

  test("forgets the typed letters on Backspace", async () => {
    const segment = await renderSegment({ locale: "tr-TR", value: morning, type: "dayPeriod" })
    await segment.type("ö")
    await segment.pressBackspace()
    await segment.type("s")
    expect(segment.onValueChange).not.toHaveBeenCalled()
  })
})

describe("date-input / typing the era", () => {
  test("picks AD from its second letter when BC starts the same", async () => {
    const segment = await renderSegment({ locale: "tr-TR", value: new CalendarDate("BC", 1, 1, 1), type: "era" })
    await segment.type("m")
    expect(segment.getText()).toBe("MÖ")
    await segment.type("s")
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("0001-01-01")
  })

  test("goes back to the era from before typing on Backspace", async () => {
    const segment = await renderSegment({ locale: "zh-CN", value: new CalendarDate("BC", 1, 1, 1), type: "era" })
    await segment.type("公")
    await segment.type("元")
    expect(segment.getText()).toBe("公元")
    await segment.pressBackspace()
    expect(segment.getText()).toBe("公元前")
    await segment.blur()
    expect(segment.onValueChange).not.toHaveBeenCalled()
  })

  test("keeps the era when a composition is cancelled", async () => {
    const segment = await renderSegment({ locale: "zh-CN", value: new CalendarDate("BC", 1, 1, 1), type: "era" })
    await segment.previewComposition("公元")
    await segment.previewComposition("")
    await segment.endComposition("")
    await segment.blur()
    expect(segment.onValueChange).not.toHaveBeenCalled()
  })

  test("keeps the era on Backspace", async () => {
    const segment = await renderSegment({ locale: "en-US", value: new CalendarDate("BC", 1, 1, 1), type: "era" })
    await segment.pressBackspace()
    expect(segment.getText()).toBe("BC")
  })
})

describe("date-input / composing digits", () => {
  test("takes the digits once, when they're confirmed", async () => {
    const segment = await renderSegment({ locale: "en-US", value: morning, type: "month" })
    await segment.startComposition()
    await segment.previewComposition("1")
    await segment.previewComposition("12")
    expect(segment.onValueChange).not.toHaveBeenCalled()
    await segment.endComposition("12")
    expect(segment.onValueChange).toHaveBeenCalledExactlyOnceWith("2025-12-15T09:30:00")
  })

  test("keeps the month when a composition is cancelled on Android", async () => {
    vi.stubGlobal("navigator", {
      userAgentData: { platform: "Android", brands: [{ brand: "Chromium", version: "143" }] },
    })
    const segment = await renderSegment({ locale: "en-US", value: morning, type: "month" })
    await segment.startComposition()
    await segment.previewComposition("2")
    await segment.previewComposition("")
    await segment.endComposition("")
    await segment.blur()
    expect(segment.onValueChange).not.toHaveBeenCalled()
  })
})

describe("date-input / matchLabel", () => {
  test("waits when a longer label is still possible", () => {
    const labels = ["民國前", "民國"]
    expect(matchLabel({ labels, typed: "民", input: "國" })).toEqual({ index: 1, typed: "民國", done: false })
    expect(matchLabel({ labels, typed: "民國", input: "前" })).toEqual({ index: 0, typed: "民國前", done: true })
  })

  test("does not need the dots and spaces in a label", () => {
    const labels = ["i. e.", "i. sz."]
    expect(matchLabel({ labels, typed: "i", input: "s" })).toEqual({ index: 1, typed: "is", done: true })
  })

  test("ignores input that starts no label", () => {
    const labels = ["AM", "PM"]
    expect(matchLabel({ labels, typed: "", input: "x" })).toBeUndefined()
    expect(matchLabel({ labels, typed: "", input: "." })).toBeUndefined()
  })
})
