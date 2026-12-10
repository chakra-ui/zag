// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as colorPicker from "../src"

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

async function setup(options: { inline?: boolean; label: boolean }) {
  const { api } = mountMachine({
    machine: colorPicker.machine,
    connect: (service, normalize) => colorPicker.connect(service, normalize),
    props: { id: "picker", inline: options.inline },
    render() {
      if (!options.label) return {}
      const label = document.createElement("label")
      label.id = "picker:label"
      return { root: label }
    },
  })
  await nextFrame()
  await nextFrame()
  return api()
}

describe("@zag-js/color-picker labelling", () => {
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
