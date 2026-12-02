// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/editable.connect"
import * as dom from "../src/editable.dom"
import { machine } from "../src/editable.machine"
import type { ActivationMode, EditableProps } from "../src/editable.types"

async function flushMicrotasks() {
  await Promise.resolve()
  await Promise.resolve()
}

function renderEditable(props: Partial<EditableProps> = {}) {
  const service = new VanillaMachine(machine, { id: "editable", ...props })
  const { scope } = service

  const root = document.createElement("div")
  root.id = dom.getRootId(scope)
  root.innerHTML = [
    `<span id="${dom.getLabelId(scope)}">Label</span>`,
    `<div id="${dom.getAreaId(scope)}">`,
    `<input id="${dom.getInputId(scope)}" />`,
    `<span id="${dom.getPreviewId(scope)}"></span>`,
    `</div>`,
    `<button id="${dom.getEditTriggerId(scope)}"></button>`,
  ].join("")
  document.body.append(root)

  service.start()

  const preview = dom.getPreviewEl(scope)!
  const listeners = new Map<string, EventListener>()

  function bindListeners() {
    for (const [type, listener] of listeners) preview.removeEventListener(type, listener)
    listeners.clear()
    const props = connect(service.service, normalizeProps).getPreviewProps() as Record<string, any>
    for (const key of Object.keys(props)) {
      if (!key.startsWith("on")) continue
      const type = key.slice(2).toLowerCase()
      const listener = ((event: Event) => props[key](event)) as EventListener
      listeners.set(type, listener)
      preview.addEventListener(type, listener)
    }
  }

  function sync() {
    const api = connect(service.service, normalizeProps)
    const props = api.getPreviewProps() as Record<string, any>
    for (const [key, value] of Object.entries(props)) {
      if (key === "children") {
        preview.textContent = value == null ? "" : String(value)
      } else if (key.startsWith("on")) {
        continue
      } else if (key === "tabIndex") {
        if (value == null) preview.removeAttribute("tabindex")
        else preview.setAttribute("tabindex", String(value))
      } else if (value === true) {
        preview.setAttribute(key, "")
      } else if (value === false || value == null) {
        preview.removeAttribute(key)
      } else {
        preview.setAttribute(key, String(value))
      }
    }
    bindListeners()
  }

  sync()

  function pressOnPreview(key: string) {
    preview.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
    sync()
  }

  function cleanup() {
    service.stop()
    root.remove()
  }

  return { service, preview, pressOnPreview, cleanup }
}

describe("@zag-js/editable preview keyboard access", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  test.each(["focus", "click", "dblclick", "none"] as const)(
    "[activationMode=%s] preview is a tab stop",
    (activationMode: ActivationMode) => {
      const { preview, cleanup } = renderEditable({ activationMode })
      expect(preview.getAttribute("tabindex")).toBe("0")
      cleanup()
    },
  )

  test.each(["focus", "click", "dblclick", "none"] as const)(
    "[activationMode=%s] Enter on the preview starts editing",
    async (activationMode: ActivationMode) => {
      const { service, pressOnPreview, cleanup } = renderEditable({ activationMode })
      expect(service.state.get()).toBe("preview")
      pressOnPreview("Enter")
      await flushMicrotasks()
      expect(service.state.get()).toBe("edit")
      cleanup()
    },
  )

  test.each(["focus", "click", "dblclick", "none"] as const)(
    "[activationMode=%s] Space on the preview starts editing",
    async (activationMode: ActivationMode) => {
      const { service, pressOnPreview, cleanup } = renderEditable({ activationMode })
      expect(service.state.get()).toBe("preview")
      pressOnPreview(" ")
      await flushMicrotasks()
      expect(service.state.get()).toBe("edit")
      cleanup()
    },
  )

  test.each(["focus", "click", "dblclick", "none"] as const)(
    "[activationMode=%s][disabled] Enter on the preview does not start editing",
    async (activationMode: ActivationMode) => {
      const { service, pressOnPreview, cleanup } = renderEditable({ activationMode, disabled: true })
      pressOnPreview("Enter")
      await flushMicrotasks()
      expect(service.state.get()).toBe("preview")
      cleanup()
    },
  )

  test("[readOnly] Enter on the preview does not start editing", async () => {
    const { service, pressOnPreview, cleanup } = renderEditable({ readOnly: true })
    pressOnPreview("Enter")
    await flushMicrotasks()
    expect(service.state.get()).toBe("preview")
    cleanup()
  })
})
