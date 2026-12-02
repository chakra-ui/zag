import { normalizeColor } from "@zag-js/color-utils"
import { describe, expect, test } from "vitest"
import { connect } from "../src/color-picker.connect"
import type { ColorPickerService } from "../src/color-picker.types"

const normalize = {
  element: (props: any) => props,
  button: (props: any) => props,
  input: (props: any) => props,
  select: (props: any) => props,
} as any

function setup(options: { inline?: boolean; label: boolean }) {
  const value = normalizeColor("#ff0000")
  const service = {
    scope: { id: "test", ids: {} },
    context: {
      get(key: string) {
        if (key === "value") return value
        if (key === "format") return "hex"
        if (key === "rendered") return { label: options.label }
        return undefined
      },
    },
    prop(key: string) {
      return key === "inline" ? !!options.inline : undefined
    },
    computed(key: string) {
      if (key === "areaValue") return value
      if (key === "valueAsString") return value.toString("hex")
      if (key === "disabled") return false
      if (key === "interactive") return true
      return undefined
    },
    state: { hasTag: () => true },
    send() {},
  } as unknown as ColorPickerService
  return connect(service, normalize)
}

describe("@zag-js/color-picker labelling", () => {
  test("the popup dialog is named by the label", () => {
    const api = setup({ label: true })
    expect(api.getContentProps()).toMatchObject({ role: "dialog", "aria-labelledby": "color-picker:test:label" })
  })

  test("the popup dialog has no label reference when no label is rendered", () => {
    const api = setup({ label: false })
    expect(api.getContentProps()["aria-labelledby"]).toBeUndefined()
  })

  test("inline content is not a dialog and has no label reference", () => {
    const api = setup({ inline: true, label: true })
    expect(api.getContentProps().role).toBeUndefined()
    expect(api.getContentProps()["aria-labelledby"]).toBeUndefined()
  })

  test("the trigger is named by the label and its own text", () => {
    const api = setup({ label: true })
    expect(api.getTriggerProps()["aria-labelledby"]).toBe("color-picker:test:label color-picker:test:trigger")
  })

  test("the trigger keeps its own name when no label is rendered", () => {
    const api = setup({ label: false })
    expect(api.getTriggerProps()["aria-labelledby"]).toBeUndefined()
    expect(api.getTriggerProps()["aria-label"]).toContain("current color is")
  })
})
