// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as carousel from "../src"

const normalizeProps = createNormalizer((props) => props) as any

let service: VanillaMachine<any> | undefined

function setup(props: Partial<carousel.Props> = {}) {
  const machine = new VanillaMachine(carousel.machine, { id: "carousel", slideCount: 4, defaultPage: 1, ...props })
  service = machine
  machine.start()
  const api = () => carousel.connect(machine.service, normalizeProps)

  const itemGroupEl = document.body.appendChild(document.createElement("div"))
  spreadProps(itemGroupEl, api().getItemGroupProps())
  const inputEl = itemGroupEl.appendChild(document.createElement("input"))

  const press = async (target: HTMLElement, key: string) => {
    target.focus()
    machine.service.send({ type: "VIEWPORT.FOCUS" })
    await Promise.resolve()
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
    target.dispatchEvent(event)
    await Promise.resolve()
    return event
  }

  return { api, itemGroupEl, inputEl, press }
}

describe("@zag-js/carousel keyboard", () => {
  beforeEach(() => {
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", Observer)
    vi.stubGlobal("ResizeObserver", Observer)
    Element.prototype.scrollTo = vi.fn() as any
  })

  afterEach(() => {
    service?.stop()
    service = undefined
    document.body.innerHTML = ""
    vi.unstubAllGlobals()
  })

  test("arrow keys change the page from the viewport", async () => {
    const { api, itemGroupEl, press } = setup()
    const event = await press(itemGroupEl, "ArrowRight")
    expect(event.defaultPrevented).toBe(true)
    expect(api().page).toBe(2)
    await press(itemGroupEl, "ArrowLeft")
    expect(api().page).toBe(1)
  })

  test("arrow keys follow the reading direction in rtl", async () => {
    const { api, itemGroupEl, press } = setup({ dir: "rtl" })
    await press(itemGroupEl, "ArrowLeft")
    expect(api().page).toBe(2)
    await press(itemGroupEl, "ArrowRight")
    expect(api().page).toBe(1)
  })

  test("keys pressed in a text field inside a slide stay in the field", async () => {
    const { api, inputEl, press } = setup()
    for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) {
      const event = await press(inputEl, key)
      expect(event.defaultPrevented, key).toBe(false)
      expect(api().page, key).toBe(1)
    }
  })
})
