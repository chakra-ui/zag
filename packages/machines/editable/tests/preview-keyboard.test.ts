// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/editable.connect"
import { machine } from "../src/editable.machine"
import type { EditableProps } from "../src/editable.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<EditableProps> = {}) {
  const service = new VanillaMachine(machine, { id: "editable", defaultValue: "Jane Doe", ...props })
  service.start()
  const getPreviewProps = () => connect(service.service, normalizeProps).getPreviewProps() as Record<string, any>
  const press = async (key: string) => {
    getPreviewProps().onKeyDown(new KeyboardEvent("keydown", { key, cancelable: true }))
    await Promise.resolve()
  }
  const getState = () => service.state.get()
  return { getPreviewProps, press, getState }
}

describe("@zag-js/editable preview keyboard", () => {
  test.each(["click", "dblclick"] as const)("[%s] preview is a button named by its value", (activationMode) => {
    const { getPreviewProps } = setup({ activationMode })
    expect(getPreviewProps().role).toBe("button")
    expect(getPreviewProps()["aria-label"]).toBeUndefined()
    expect(getPreviewProps().children).toBe("Jane Doe")
  })

  test.each(["click", "dblclick"] as const)("[%s] Enter and Space start editing", async (activationMode) => {
    for (const key of ["Enter", " "]) {
      const { press, getState } = setup({ activationMode })
      await press(key)
      expect(getState()).toBe("edit")
    }
  })

  test.each(["focus", "none"] as const)("[%s] preview keeps its label and ignores Enter", async (activationMode) => {
    const { getPreviewProps, press, getState } = setup({ activationMode })
    expect(getPreviewProps().role).toBeUndefined()
    expect(getPreviewProps()["aria-label"]).toBe("edit")
    await press("Enter")
    expect(getState()).toBe("preview")
  })

  test.each([{ disabled: true }, { readOnly: true }])("%o: Enter does not start editing", async (props) => {
    const { press, getState } = setup({ activationMode: "click", ...props })
    await press("Enter")
    expect(getState()).toBe("preview")
  })
})
