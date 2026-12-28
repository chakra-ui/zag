// @vitest-environment jsdom

import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, expect, onTestFinished, test, vi } from "vitest"
import { collection } from "../src/query-input.collection"
import { connect } from "../src/query-input.connect"
import { machine } from "../src/query-input.machine"

async function flush() {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

async function nextFrame() {
  vi.advanceTimersToNextFrame()
  await flush()
}

/** Mounts a real input and focuses it. */
async function mount(props: Record<string, any>) {
  const controlEl = document.createElement("div")
  const inputEl = document.createElement("input")
  controlEl.append(inputEl)
  document.body.append(controlEl)

  const service = new VanillaMachine(machine as any, {
    id: "query",
    positioning: { listeners: false },
    ...props,
  })

  const render = () => {
    const api = connect(service.service as any, normalizeProps)
    spreadProps(controlEl, api.getControlProps())
    spreadProps(inputEl, api.getInputProps())
  }

  render()
  service.subscribe(render)
  service.start()
  await flush()

  onTestFinished(() => {
    service.stop()
    controlEl.remove()
  })

  inputEl.focus()
  await flush()

  const press = async (key: string) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
    inputEl.dispatchEvent(event)
    await flush()
    return event
  }

  const type = async (value: string) => {
    inputEl.value = value
    inputEl.dispatchEvent(new InputEvent("input", { bubbles: true }))
    await flush()
  }

  return { press, type }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  vi.useRealTimers()
})

test("a same-text native pick reports numeric zero and leaves the next keystroke as input-change", async () => {
  const original = Object.getOwnPropertyDescriptor(document, "queryCommandSupported")
  Object.defineProperty(document, "queryCommandSupported", { configurable: true, value: () => true })
  onTestFinished(() => {
    if (original) Object.defineProperty(document, "queryCommandSupported", original)
    else Reflect.deleteProperty(document, "queryCommandSupported")
  })

  const onValueChange = vi.fn()
  const onSuggestionSelect = vi.fn()
  const items = collection<any>({ items: [0], itemToValue: String, itemToString: String })
  const { press, type } = await mount({ defaultValue: "0", collection: items, onValueChange, onSuggestionSelect })

  await press("ArrowDown")
  const event = await press("Enter")
  expect(event.defaultPrevented).toBe(true)
  await nextFrame()

  expect(onSuggestionSelect).toHaveBeenCalledExactlyOnceWith({ item: 0, value: "0" })
  expect(onValueChange).not.toHaveBeenCalled()

  await type("01")
  expect(onValueChange).toHaveBeenCalledWith(expect.objectContaining({ value: "01", reason: "input-change" }))
})
