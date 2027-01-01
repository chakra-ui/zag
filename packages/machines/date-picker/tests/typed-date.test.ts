// @vitest-environment jsdom

import { createCalendar } from "@internationalized/date"
import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, describe, expect, test, vi } from "vitest"
import * as datePicker from "../src"

function setup(props: Partial<datePicker.Props> = {}) {
  const onValueInvalid = vi.fn()
  const { act, service, api, start, end, hidden } = mountMachine({
    machine: datePicker.machine,
    connect: datePicker.connect,
    props: { id: "date", name: "date", locale: "en-US", timeZone: "UTC", onValueInvalid, ...props },
    render(bind) {
      const root = document.createElement("div")
      const control = root.appendChild(document.createElement("div"))
      const start = control.appendChild(document.createElement("input"))
      const end = control.appendChild(document.createElement("input"))
      const hidden = root.appendChild(document.createElement("input"))
      bind(control, (api) => api.getControlProps())
      bind(start, (api) => api.getInputProps())
      bind(end, (api) => api.getInputProps({ index: 1 }))
      bind(hidden, (api) => api.getHiddenInputProps())
      return { root, start, end, hidden }
    },
  })

  const typeText = (input: HTMLInputElement, text: string) =>
    act(() => {
      input.focus()
      input.value = text
      input.dispatchEvent(new InputEvent("input", { bubbles: true }))
    })

  const commitText = async (input: HTMLInputElement, text: string) => {
    await typeText(input, text)
    await act(() => input.blur())
  }

  const getValue = () => service.context.get("value").map((date) => date?.toString())
  return { act, api, start, end, hidden, typeText, commitText, getValue, onValueInvalid }
}

const isMarkedInvalid = (input: HTMLInputElement) => input.getAttribute("aria-invalid") === "true"

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("date-picker / typed date", () => {
  test("an ISO date selects that day behind UTC", async () => {
    vi.stubEnv("TZ", "America/New_York")
    const { start, commitText, getValue } = setup({ timeZone: "America/New_York" })
    await commitText(start, "2024-01-15")
    expect(getValue()).toEqual(["2024-01-15"])
    expect(start.value).toBe("01/15/2024")
  })

  test("leaving a Thai input keeps the year", async () => {
    const { start, commitText, getValue } = setup({
      locale: "th-TH",
      createCalendar,
      defaultValue: [datePicker.parse("2024-01-15")],
    })
    await commitText(start, "16/01/2567")
    expect(getValue()).toEqual(["2024-01-16"])
  })
})

describe("date-picker / typing on", () => {
  test("text typed right after Enter isn't replaced by the date", async () => {
    const { act, start, typeText } = setup()
    await typeText(start, "01/15/2024")
    await act(async () => {
      start.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
      await Promise.resolve()
      start.value = "01/16"
      start.dispatchEvent(new InputEvent("input", { bubbles: true }))
    })
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(start.value).toBe("01/16")
  })
})

describe("date-picker / invalid text", () => {
  test("text that isn't a date stays and keeps the value", async () => {
    const { start, commitText, getValue, onValueInvalid } = setup({ defaultValue: [datePicker.parse("2024-01-15")] })
    await commitText(start, "99/99")
    expect(start.value).toBe("99/99")
    expect(getValue()).toEqual(["2024-01-15"])
    expect(isMarkedInvalid(start)).toBe(true)
    expect(start.validationMessage).toContain("Enter a valid date, like 12/31/")
    expect(onValueInvalid).toHaveBeenCalledExactlyOnceWith({ index: 0, text: "99/99", reason: "bad-input" })
  })

  test("a date before min is refused", async () => {
    const { start, commitText, getValue, onValueInvalid } = setup({ min: datePicker.parse("2024-01-10") })
    await commitText(start, "01/05/2024")
    expect(start.value).toBe("01/05/2024")
    expect(getValue()).toEqual([])
    expect(start.validationMessage).toBe("Enter 01/10/2024 or a later date")
    expect(onValueInvalid).toHaveBeenCalledWith({ index: 0, text: "01/05/2024", reason: "range-underflow" })
  })

  test("a date after max is refused", async () => {
    const { start, commitText, onValueInvalid } = setup({ max: datePicker.parse("2024-01-10") })
    await commitText(start, "01/15/2024")
    expect(start.validationMessage).toBe("Enter 01/10/2024 or an earlier date")
    expect(onValueInvalid).toHaveBeenCalledWith({ index: 0, text: "01/15/2024", reason: "range-overflow" })
  })

  test("an unavailable date is refused", async () => {
    const { start, commitText, onValueInvalid } = setup({ unavailable: { weekday: [0, 6] } })
    await commitText(start, "01/13/2024")
    expect(start.value).toBe("01/13/2024")
    expect(onValueInvalid).toHaveBeenCalledWith({ index: 0, text: "01/13/2024", reason: "unavailable" })
  })

  test("the browser knows while typing, the user only after leaving", async () => {
    const { act, start, typeText } = setup()
    await typeText(start, "99/99")
    expect(start.validity.customError).toBe(true)
    expect(isMarkedInvalid(start)).toBe(false)

    await act(() => start.blur())
    expect(isMarkedInvalid(start)).toBe(true)
  })

  test("typing a date clears the error", async () => {
    const { start, commitText, typeText } = setup()
    await commitText(start, "99/99")
    await typeText(start, "01/15/2024")
    expect(isMarkedInvalid(start)).toBe(false)
    expect(start.validity.valid).toBe(true)
  })

  test("emptying the input clears the error", async () => {
    const { start, commitText, typeText } = setup()
    await commitText(start, "99/99")
    await typeText(start, "")
    expect(isMarkedInvalid(start)).toBe(false)
    expect(start.validity.valid).toBe(true)
  })

  test("only the wrong input of a range is marked", async () => {
    const { start, end, commitText, getValue } = setup({ selectionMode: "range" })
    await commitText(start, "99/99")
    await commitText(end, "01/20/2024")
    expect(getValue()).toEqual([undefined, "2024-01-20"])
    expect(start.value).toBe("99/99")
    expect(isMarkedInvalid(start)).toBe(true)
    expect(isMarkedInvalid(end)).toBe(false)
  })

  test("leaving an unchanged date the limits refuse isn't an error of the text", async () => {
    const { act, start, onValueInvalid } = setup({
      defaultValue: [datePicker.parse("2024-01-15")],
      max: datePicker.parse("2024-01-10"),
    })
    await act(() => start.focus())
    await act(() => start.blur())
    expect(onValueInvalid).not.toHaveBeenCalled()
  })

  test("a default value past max is kept and marked invalid", () => {
    const { start, getValue } = setup({
      defaultValue: [datePicker.parse("2024-01-15")],
      max: datePicker.parse("2024-01-10"),
    })
    expect(getValue()).toEqual(["2024-01-15"])
    expect(isMarkedInvalid(start)).toBe(true)
  })

  test("a month picker accepts a month that holds max", async () => {
    const { start, commitText, getValue, onValueInvalid } = setup({
      minView: "month",
      max: datePicker.parse("2024-06-10"),
      parse: () => datePicker.parse("2024-06-17"),
    })
    await commitText(start, "06/2024")
    expect(getValue()).toEqual(["2024-06-01"])
    expect(onValueInvalid).not.toHaveBeenCalled()
  })

  test("translations change the message", async () => {
    const { start, commitText } = setup({ translations: { invalidDate: ({ reason }) => `Falsch: ${reason}` } })
    await commitText(start, "99/99")
    expect(start.validationMessage).toBe("Falsch: bad-input")
  })
})

describe("date-picker / hidden input", () => {
  test("submits the date as ISO", async () => {
    const { start, hidden, commitText } = setup()
    await commitText(start, "01/15/2024")
    expect(hidden.name).toBe("date")
    expect(hidden.value).toBe("2024-01-15")
    expect(start.name).toBe("")
  })

  test("submits a Buddhist date as a Gregorian one", async () => {
    const { start, hidden, commitText } = setup({ locale: "th-TH", createCalendar })
    await commitText(start, "15/01/2567")
    expect(hidden.value).toBe("2024-01-15")
  })
})

describe("date-picker / hint and error text", () => {
  test("the hint follows the locale", () => {
    const { api } = setup({ locale: "de-DE" })
    expect(api().getFormatHint()).toBe("dd.mm.yyyy")
  })

  test("the error belongs to one input and clears once it's fixed", async () => {
    const { api, end, commitText, typeText } = setup({ selectionMode: "range", max: datePicker.parse("2024-01-10") })
    await commitText(end, "01/15/2024")
    expect(api().getInputError()).toBeUndefined()
    expect(api().getInputError({ index: 1 })).toBe("Enter 01/10/2024 or an earlier date")

    await typeText(end, "01/09/2024")
    expect(api().getInputError({ index: 1 })).toBeUndefined()
  })
})
