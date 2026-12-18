// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as combobox from "../src"

const collection = combobox.collection({ items: ["30", "40", "50"] })

let service: VanillaMachine<any> | undefined
let input: HTMLInputElement

beforeEach(() => {
  // Frames only run when advanced, so keys arrive before the first highlight is set
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function setup(props: Partial<combobox.Props> = {}) {
  input = document.body.appendChild(document.createElement("input"))
  // The content is rendered as soon as the combobox opens, before the frame runs
  const content = document.body.appendChild(document.createElement("div"))
  content.id = "combobox:num:content"
  service = new VanillaMachine(combobox.machine, { id: "num", collection, ...props })
  const render = () => spreadProps(input, combobox.connect(service!.service, normalizeProps).getInputProps())
  service.subscribe(render)
  service.start()
  render()
  input.focus()
}

const press = async (key: string, init: KeyboardEventInit = {}) => {
  input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }))
  await Promise.resolve()
}

const highlighted = () => service!.context.get("highlightedValue")
const value = () => service!.context.get("value")
const isOpen = () => service!.service.state.hasTag("open")

describe("combobox / keys before the first highlight", () => {
  test("ArrowDown pressed before the frame moves on from the selected item", async () => {
    setup({ defaultValue: ["40"] })
    await press("ArrowDown")
    await press("ArrowDown")
    vi.advanceTimersToNextFrame()
    expect(highlighted()).toBe("50")

    await press("Enter")
    expect(value()).toEqual(["50"])
  })

  test("Enter pressed before the frame selects the first highlight", async () => {
    setup()
    await press("ArrowDown")
    await press("Enter")
    expect(value()).toEqual(["30"])
    expect(isOpen()).toBe(false)
  })

  test("Enter pressed before the frame doesn't submit the form", async () => {
    setup()
    await press("ArrowDown")
    const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })
    input.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })

  test("Enter pressed before the frame opens the item's link", async () => {
    const navigate = vi.fn()
    setup({ navigate })
    const link = document.getElementById("combobox:num:content")!.appendChild(document.createElement("a"))
    link.setAttribute("role", "option")
    link.dataset.value = "30"
    link.href = "/thirty"
    await press("ArrowDown")
    await press("Enter", { metaKey: true })
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ value: "30", node: link }))
  })

  test("End pressed before the frame is not overwritten", async () => {
    setup({ defaultValue: ["40"] })
    await press("ArrowDown")
    await press("End")
    vi.advanceTimersToNextFrame()
    expect(highlighted()).toBe("50")
  })

  test("an item highlighted by the pointer before the frame stays highlighted", async () => {
    setup({ defaultValue: ["40"] })
    await press("ArrowDown")
    service!.send({ type: "ITEM.POINTER_MOVE", value: "30" })
    await Promise.resolve()
    vi.advanceTimersToNextFrame()
    expect(highlighted()).toBe("30")
  })

  test("a collection change before the frame keeps the selected item highlighted", async () => {
    setup({ defaultValue: ["40"], inputBehavior: "autohighlight" })
    await press("ArrowDown")
    // e.g. the list is reset in onOpenChange after being filtered
    service!.send({ type: "CHILDREN_CHANGE" })
    await Promise.resolve()
    vi.advanceTimersToNextFrame()
    await Promise.resolve()
    expect(highlighted()).toBe("40")
  })

  test("Alt+ArrowUp closes without running the pending highlight", async () => {
    setup({ defaultValue: ["40"] })
    await press("ArrowDown")
    await press("ArrowUp", { altKey: true })
    vi.advanceTimersToNextFrame()
    expect(isOpen()).toBe(false)
    expect(highlighted()).toBe(null)
  })
})
