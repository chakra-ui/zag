// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/rating-group.connect"
import { machine } from "../src/rating-group.machine"
import type { RatingGroupProps } from "../src/rating-group.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<RatingGroupProps> = {}) {
  const onValueChange = vi.fn()
  const onHoverChange = vi.fn()
  const service = new VanillaMachine(machine, { id: "rating", onValueChange, onHoverChange, ...props })
  service.start()
  return { service, onValueChange, onHoverChange, api: () => connect(service.service, normalizeProps) }
}

/** Runs a call and waits for the machine to handle the events it sent */
async function act(fn: () => void) {
  fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

/** Creates an element with the string and number attributes of a prop getter */
function element(tag: string, props: Record<string, any>) {
  const el = document.createElement(tag)
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "string" || typeof value === "number") el.setAttribute(key, String(value))
  }
  return el
}

/** Renders the control and its items into the document */
function renderControl(api: ReturnType<typeof connect>) {
  const control = element("div", api.getControlProps())
  const items = api.items.map((index) => element("span", api.getItemProps({ index })))
  control.append(...items)
  document.body.append(control)
  return control
}

function highlighted(api: ReturnType<typeof connect>) {
  return api.items.filter((index) => api.getItemState({ index }).highlighted)
}

describe("rating-group / value", () => {
  test("highlights the stars up to the default value and checks only that star", async () => {
    const { api } = setup({ defaultValue: 3 })

    expect(highlighted(api())).toEqual([1, 2, 3])
    expect(api().getItemProps({ index: 3 })).toHaveProperty("aria-checked", true)
    expect(api().getItemProps({ index: 2 })).toHaveProperty("aria-checked", false)
  })

  test("fills the star a half value ends in by half", async () => {
    const { api } = setup({ defaultValue: 2.5, step: 0.5 })

    expect(highlighted(api())).toEqual([1, 2, 3])
    expect(api().getItemState({ index: 2 }).fill).toBe(1)
    expect(api().getItemState({ index: 3 }).fill).toBe(0.5)
    expect(api().getItemState({ index: 4 }).fill).toBe(0)
    expect(api().getItemProps({ index: 3 }).style).toHaveProperty("--rating-group-item-fill", "50%")
  })

  test("has no checked star when empty, but keeps the first star in the tab order", async () => {
    const { api } = setup()

    expect(api().value).toBe(-1)
    expect(highlighted(api())).toEqual([])
    expect(api().getItemProps({ index: 1 })).toHaveProperty("tabIndex", 0)
    expect(api().getItemProps({ index: 2 })).toHaveProperty("tabIndex", -1)
  })

  test("snaps the value when step changes", async () => {
    const { service, api } = setup({ defaultValue: 2.5, step: 0.5 })

    await act(() => service.updateProps({ id: "rating", step: 1 }))

    expect(api().value).toBe(3)
  })

  test("does not update a controlled value on its own", async () => {
    const { api, onValueChange } = setup({ value: 2 })

    await act(() => api().getItemProps({ index: 4 }).onClick())

    expect(onValueChange).toHaveBeenCalledWith(expect.objectContaining({ value: 4 }))
    expect(api().value).toBe(2)
  })
})

describe("rating-group / change reasons", () => {
  test("reports item-click when a star is clicked", async () => {
    const { api, onValueChange } = setup()

    await act(() => api().getItemProps({ index: 4 }).onClick())

    expect(onValueChange).toHaveBeenLastCalledWith({ value: 4, reason: "item-click" })
  })

  test("reports script for setValue and clearValue", async () => {
    const { api, onValueChange } = setup()

    await act(() => api().setValue(2))
    expect(onValueChange).toHaveBeenLastCalledWith({ value: 2, reason: "script" })

    await act(() => api().clearValue())
    expect(onValueChange).toHaveBeenLastCalledWith({ value: -1, reason: "script" })
  })

  test("reports keyboard for arrow keys", async () => {
    const { service, onValueChange } = setup({ defaultValue: 2 })

    await act(() => service.send({ type: "ITEM.FOCUS" }))
    await act(() => service.send({ type: "VALUE.INCREMENT", src: "keyboard" }))

    expect(onValueChange).toHaveBeenLastCalledWith({ value: 3, reason: "keyboard" })
  })
})

describe("rating-group / hover", () => {
  test("previews the hovered value and restores the value on leave", async () => {
    const { service, api, onHoverChange } = setup({ defaultValue: 2 })

    await act(() => service.send({ type: "ITEM.POINTER_MOVE", index: 4, percent: 0.8 }))
    expect(highlighted(api())).toEqual([1, 2, 3, 4])
    expect(api().getItemProps({ index: 2 })).toHaveProperty("aria-checked", true)
    expect(onHoverChange).toHaveBeenLastCalledWith({ hoveredValue: 4 })

    await act(() => service.send({ type: "CONTROL.POINTER_LEAVE" }))
    expect(highlighted(api())).toEqual([1, 2])
    expect(onHoverChange).toHaveBeenLastCalledWith({ hoveredValue: -1 })
  })

  test("previews a half star on the leading half with a step of 0.5", async () => {
    const { service, api } = setup({ step: 0.5 })

    await act(() => service.send({ type: "ITEM.POINTER_MOVE", index: 3, percent: 0.3 }))

    expect(api().hoveredValue).toBe(2.5)
    expect(api().getItemState({ index: 3 }).fill).toBe(0.5)
  })

  test("previews the whole star with the default step", async () => {
    const { service, api } = setup()

    await act(() => service.send({ type: "ITEM.POINTER_MOVE", index: 3, percent: 0.3 }))

    expect(api().hoveredValue).toBe(3)
  })

  test("commits the hovered value on click", async () => {
    const { service, api } = setup({ step: 0.5 })

    await act(() => service.send({ type: "ITEM.POINTER_MOVE", index: 3, percent: 0.3 }))
    await act(() => api().getItemProps({ index: 3 }).onClick())

    expect(api().value).toBe(2.5)
  })

  test("arrow keys change the value while the pointer is over the stars", async () => {
    const { service, api } = setup({ defaultValue: 2 })

    await act(() => service.send({ type: "ITEM.POINTER_MOVE", index: 2, percent: 0.8 }))
    await act(() => service.send({ type: "ITEM.FOCUS" }))
    await act(() => service.send({ type: "VALUE.INCREMENT", src: "keyboard" }))

    expect(api().value).toBe(3)
    expect(api().hovering).toBe(false)
    expect(highlighted(api())).toEqual([1, 2, 3])
  })
})

describe("rating-group / keyboard", () => {
  test("steps by one star and stops at the ends", async () => {
    const { service, api } = setup({ defaultValue: 4 })
    await act(() => service.send({ type: "ITEM.FOCUS" }))

    await act(() => service.send({ type: "VALUE.INCREMENT", src: "keyboard" }))
    await act(() => service.send({ type: "VALUE.INCREMENT", src: "keyboard" }))
    expect(api().value).toBe(5)

    await act(() => service.send({ type: "VALUE.FIRST", src: "keyboard" }))
    await act(() => service.send({ type: "VALUE.DECREMENT", src: "keyboard" }))
    await act(() => service.send({ type: "VALUE.DECREMENT", src: "keyboard" }))
    expect(api().value).toBe(0)
  })

  test("steps by half a star with a step of 0.5", async () => {
    const { service, api } = setup({ defaultValue: 2, step: 0.5 })
    await act(() => service.send({ type: "ITEM.FOCUS" }))

    await act(() => service.send({ type: "VALUE.INCREMENT", src: "keyboard" }))
    expect(api().value).toBe(2.5)

    await act(() => service.send({ type: "VALUE.DECREMENT", src: "keyboard" }))
    await act(() => service.send({ type: "VALUE.DECREMENT", src: "keyboard" }))
    expect(api().value).toBe(1.5)
  })

  test("steps by any fraction of a star", async () => {
    const { service, api } = setup({ defaultValue: 2, step: 0.25 })
    await act(() => service.send({ type: "ITEM.FOCUS" }))

    await act(() => service.send({ type: "VALUE.INCREMENT", src: "keyboard" }))
    expect(api().value).toBe(2.25)

    expect(api().getItemState({ index: 3 }).fill).toBe(0.25)
    expect(api().getItemProps({ index: 3 }).style).toHaveProperty("--rating-group-item-fill", "25%")

    await act(() => service.send({ type: "ITEM.POINTER_MOVE", index: 4, percent: 0.6 }))
    expect(api().hoveredValue).toBe(3.75)
    expect(api().getItemState({ index: 4 }).fill).toBe(0.75)
  })

  test("counts the midpoint of a star as the next step", async () => {
    const { service, api } = setup({ step: 0.5 })

    await act(() => service.send({ type: "ITEM.POINTER_MOVE", index: 3, percent: 0.5 }))

    expect(api().hoveredValue).toBe(3)
  })

  test("increments from empty to the first step", async () => {
    const { service, api } = setup()
    await act(() => service.send({ type: "ITEM.FOCUS" }))

    await act(() => service.send({ type: "VALUE.INCREMENT", src: "keyboard" }))

    expect(api().value).toBe(1)
  })

  test("Home and End jump to the first and last star", async () => {
    const { service, api } = setup({ defaultValue: 3, count: 10 })
    await act(() => service.send({ type: "ITEM.FOCUS" }))

    await act(() => service.send({ type: "VALUE.LAST", src: "keyboard" }))
    expect(api().value).toBe(10)

    await act(() => service.send({ type: "VALUE.FIRST", src: "keyboard" }))
    expect(api().value).toBe(1)
  })

  test("Space rates the focused star only when nothing is rated", async () => {
    const { service, api } = setup()
    await act(() => service.send({ type: "ITEM.FOCUS" }))

    await act(() => service.send({ type: "ITEM.SELECT", value: 1, src: "keyboard" }))
    expect(api().value).toBe(1)

    await act(() => service.send({ type: "ITEM.SELECT", value: 4, src: "keyboard" }))
    expect(api().value).toBe(1)
  })
})

describe("rating-group / focus", () => {
  test("focus() focuses the checked star", async () => {
    const { api } = setup({ defaultValue: 3 })
    const control = renderControl(api())

    api().focus()

    expect(document.activeElement).toBe(control.children[2])
    control.remove()
  })

  test("focus() focuses the first star when nothing is rated", async () => {
    const { api } = setup()
    const control = renderControl(api())

    api().focus()

    expect(document.activeElement).toBe(control.children[0])
    control.remove()
  })
})

describe("rating-group / read-only and disabled", () => {
  test("read-only keeps only the checked star focusable and ignores clicks", async () => {
    const { api, onValueChange } = setup({ readOnly: true, defaultValue: 3 })

    expect(api().getItemProps({ index: 3 })).toHaveProperty("tabIndex", 0)
    expect(api().getItemProps({ index: 1 }).tabIndex).toBeUndefined()

    await act(() => api().getItemProps({ index: 5 }).onClick())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test("disabled removes every star from the tab order and ignores clicks", async () => {
    const { api, onValueChange } = setup({ disabled: true, defaultValue: 3 })

    expect(api().getItemProps({ index: 1 }).tabIndex).toBeUndefined()
    expect(api().getItemProps({ index: 3 }).tabIndex).toBeUndefined()
    expect(api().getItemProps({ index: 3 })).toHaveProperty("aria-disabled", true)

    await act(() => api().getItemProps({ index: 5 }).onClick())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test("ignores pointer moves when not interactive", async () => {
    const { api, onHoverChange } = setup({ readOnly: true, defaultValue: 3 })

    await act(() => api().getControlProps().onPointerMove({ pointerType: "mouse" }))

    expect(onHoverChange).not.toHaveBeenCalled()
  })
})

describe("rating-group / form", () => {
  test("the hidden input carries the name and an empty string when unrated", async () => {
    const { api } = setup({ name: "score" })

    expect(api().getHiddenInputProps()).toMatchObject({ name: "score", defaultValue: "" })
  })

  test("the hidden input carries the value", async () => {
    const { api } = setup({ name: "score", defaultValue: 4 })

    expect(api().getHiddenInputProps()).toHaveProperty("defaultValue", 4)
  })

  test("a form reset restores the default value", async () => {
    const { service, api, onValueChange } = setup({ defaultValue: 2 })

    await act(() => api().setValue(5))
    await act(() => service.send({ type: "VALUE.RESET", src: "form-reset" }))

    expect(api().value).toBe(2)
    expect(onValueChange).toHaveBeenLastCalledWith({ value: 2, reason: "form-reset" })
  })
})

describe("rating-group / labelling", () => {
  test("announces each star with ratingValueText and the checked star with the value", async () => {
    const { api } = setup({
      defaultValue: 2.5,
      step: 0.5,
      translations: { ratingValueText: (value) => `${value} out of 5` },
    })

    expect(api().getItemProps({ index: 1 })).toHaveProperty("aria-label", "1 out of 5")
    expect(api().getItemProps({ index: 3 })).toHaveProperty("aria-label", "2.5 out of 5")
  })

  test("exposes the scale with posinset and setsize", async () => {
    const { api } = setup({ count: 10 })

    expect(api().getItemProps({ index: 7 })).toMatchObject({ "aria-posinset": 7, "aria-setsize": 10 })
  })
})
