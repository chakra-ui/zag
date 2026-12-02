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

function createService(inline: boolean) {
  const value = normalizeColor("#ff0000")
  return {
    scope: { id: "test", ids: {} },
    context: {
      get(key: string) {
        if (key === "value") return value
        if (key === "format") return "hex"
        return undefined
      },
    },
    prop(key: string) {
      return key === "inline" ? inline : undefined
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
}

describe("color picker content", () => {
  test("the popup dialog is named by the label element", () => {
    const api = connect(createService(false), normalize)
    expect(api.getContentProps()).toMatchObject({
      role: "dialog",
      "aria-labelledby": "color-picker:test:label",
    })
  })

  test("inline content is not a labelled dialog", () => {
    const api = connect(createService(true), normalize)
    const props = api.getContentProps()
    expect(props.role).toBeUndefined()
    expect(props["aria-labelledby"]).toBeUndefined()
  })
})
