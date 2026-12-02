// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import * as colorPicker from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

async function setup(options: { inline?: boolean; label: boolean }) {
  if (options.label) {
    const label = document.createElement("label")
    label.id = "picker:label"
    document.body.append(label)
  }
  const service = new VanillaMachine(colorPicker.machine, { id: "picker", inline: options.inline })
  service.start()
  await nextFrame()
  await nextFrame()
  return colorPicker.connect(service.service, normalizeProps)
}

describe("@zag-js/color-picker labelling", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  test("the popup dialog is named by the label", async () => {
    const api = await setup({ label: true })
    expect(api.getContentProps()).toMatchObject({ role: "dialog", "aria-labelledby": "picker:label" })
  })

  test("the popup dialog has no label reference when no label is rendered", async () => {
    const api = await setup({ label: false })
    expect(api.getContentProps()["aria-labelledby"]).toBeUndefined()
  })

  test("inline content is not a dialog and has no label reference", async () => {
    const api = await setup({ inline: true, label: true })
    expect(api.getContentProps().role).toBeUndefined()
    expect(api.getContentProps()["aria-labelledby"]).toBeUndefined()
  })

  test("the trigger is named by the label and its own text", async () => {
    const api = await setup({ label: true })
    expect(api.getTriggerProps()["aria-labelledby"]).toBe("picker:label picker:trigger")
  })

  test("the trigger keeps its own name when no label is rendered", async () => {
    const api = await setup({ label: false })
    expect(api.getTriggerProps()["aria-labelledby"]).toBeUndefined()
  })
})
