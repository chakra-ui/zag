// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as combobox from "../src"

test("typed text stays when a selected item reaches the collection", async () => {
  const { act, send, service, setProps } = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "tags",
      multiple: true,
      defaultValue: ["react"],
      collection: combobox.collection({ items: ["vue"] }),
    },
  })

  await act(() => send({ type: "INPUT.FOCUS" }))
  await act(() => send({ type: "INPUT.CHANGE", value: "re", src: "input-change" }))
  expect(service.context.get("inputValue")).toBe("re")

  await setProps({ collection: combobox.collection({ items: ["react", "vue"] }) })
  await act(() => {})
  expect(service.context.get("inputValue")).toBe("re")
})

test("typed text stays when a chip is removed while another selected item is loading", async () => {
  const { act, send, service } = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "tags",
      multiple: true,
      defaultValue: ["react", "unloaded"],
      collection: combobox.collection({ items: ["react", "vue"] }),
    },
  })

  await act(() => send({ type: "INPUT.FOCUS" }))
  await act(() => send({ type: "INPUT.CHANGE", value: "vu", src: "input-change" }))

  await act(() => send({ type: "CHIP.REMOVE", value: "react" }))
  await act(() => {})
  expect(service.context.get("value")).toEqual(["unloaded"])
  expect(service.context.get("inputValue")).toBe("vu")
})

test("typed text is cleared when a value is added from outside", async () => {
  const { act, api, send, service, setProps } = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "tags",
      multiple: true,
      value: ["react"],
      collection: combobox.collection({ items: ["react", "vue"] }),
    },
  })

  await act(() => send({ type: "INPUT.FOCUS" }))
  await act(() => send({ type: "INPUT.CHANGE", value: "vu", src: "input-change" }))
  expect(api().inputValue).toBe("vu")

  await setProps({ value: ["react", "vue"] })
  await act(() => {})
  expect(service.context.get("inputValue")).toBe("")
})

async function typeIntoOpenList() {
  const onInputValueChange = vi.fn()
  const harness = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "country",
      open: true,
      defaultValue: ["Togo"],
      collection: combobox.collection({ items: ["Togo", "Malta"] }),
      onInputValueChange,
    },
  })
  await harness.act(() => harness.send({ type: "INPUT.CHANGE", value: "Togozz", src: "input-change" }))
  expect(harness.api().inputValue).toBe("Togozz")
  return { ...harness, onInputValueChange }
}

test("a trigger click keeps the typed text until the owner closes the list", async () => {
  const { act, api, send, setProps, onInputValueChange } = await typeIntoOpenList()

  await act(() => send({ type: "TRIGGER.CLICK", src: "trigger-click" }))
  expect(api().open).toBe(true)
  expect(api().inputValue).toBe("Togozz")

  await setProps({ open: false })
  await act(() => {})
  expect(api().open).toBe(false)
  expect(api().inputValue).toBe("Togo")
  expect(onInputValueChange).toHaveBeenLastCalledWith({ inputValue: "Togo", reason: "trigger-click" })
})

test("setOpen(false) keeps the typed text until the owner closes the list", async () => {
  const { act, api, setProps } = await typeIntoOpenList()

  await act(() => api().setOpen(false))
  expect(api().open).toBe(true)
  expect(api().inputValue).toBe("Togozz")

  await setProps({ open: false })
  await act(() => {})
  expect(api().inputValue).toBe("Togo")
})

test("text restored when the owner closes the list isn't reported as typed", async () => {
  const { act, api, setProps, onInputValueChange } = await typeIntoOpenList()

  await setProps({ open: false })
  await act(() => {})
  expect(api().inputValue).toBe("Togo")
  expect(onInputValueChange.mock.lastCall?.[0].reason).not.toBe("input-change")
})

test("Escape keeps the typed text until the owner closes the list", async () => {
  const { act, api, send, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "LAYER.ESCAPE", src: "escape-key" }))
  expect(api().inputValue).toBe("Togozz")

  await setProps({ open: false })
  await act(() => {})
  expect(api().inputValue).toBe("Togo")
})

test("Escape brings back a cleared value only once the owner closes the list", async () => {
  const { act, api, send, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "INPUT.CHANGE", value: "", src: "input-change" }))
  expect(api().value).toEqual([])
  await act(() => send({ type: "INPUT.CHANGE", value: "Mal", src: "input-change" }))

  await act(() => send({ type: "LAYER.ESCAPE", src: "escape-key" }))
  expect(api().open).toBe(true)
  expect(api().value).toEqual([])
  expect(api().inputValue).toBe("Mal")

  await setProps({ open: false })
  await act(() => {})
  expect(api().value).toEqual(["Togo"])
  expect(api().inputValue).toBe("Togo")
})

test("a click outside doesn't bring back a cleared value", async () => {
  const { act, api, send, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "INPUT.CHANGE", value: "", src: "input-change" }))
  await act(() => send({ type: "LAYER.INTERACT_OUTSIDE", src: "interact-outside", restoreFocus: false }))

  await setProps({ open: false })
  await act(() => {})
  expect(api().value).toEqual([])
  expect(api().inputValue).toBe("")
})

test("Escape keeps an item chosen after the value was cleared", async () => {
  const { act, api, send } = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "country",
      defaultOpen: true,
      closeOnSelect: false,
      defaultValue: ["Togo"],
      collection: combobox.collection({ items: ["Togo", "Malta"] }),
    },
  })

  await act(() => send({ type: "INPUT.CHANGE", value: "", src: "input-change" }))
  await act(() => send({ type: "ITEM.CLICK", value: "Malta", src: "item-select" }))
  expect(api().value).toEqual(["Malta"])

  await act(() => send({ type: "LAYER.ESCAPE", src: "escape-key" }))
  expect(api().open).toBe(false)
  expect(api().value).toEqual(["Malta"])
})

test("a click outside keeps the typed text until the owner closes the list", async () => {
  const { act, api, send, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "LAYER.INTERACT_OUTSIDE", src: "interact-outside", restoreFocus: false }))
  expect(api().inputValue).toBe("Togozz")

  await setProps({ open: false })
  await act(() => {})
  expect(api().inputValue).toBe("Togo")
})

test("Enter on unmatched text keeps it until the owner closes the list", async () => {
  const { act, api, send, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "INPUT.ENTER", src: "item-select" }))
  expect(api().inputValue).toBe("Togozz")

  await setProps({ open: false })
  await act(() => {})
  expect(api().inputValue).toBe("Togo")
})

test("Enter on unmatched text discards it in an inline list, which never closes", async () => {
  const { act, api, send } = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "command",
      inline: true,
      defaultValue: ["Togo"],
      collection: combobox.collection({ items: ["Togo", "Malta"] }),
    },
  })

  await act(() => send({ type: "INPUT.CHANGE", value: "zzz", src: "input-change" }))
  await act(() => send({ type: "INPUT.ENTER", src: "item-select" }))
  expect(api().inputValue).toBe("Togo")
})

test("choosing an item reports only its own label", async () => {
  const { act, api, send, onInputValueChange } = await typeIntoOpenList()
  onInputValueChange.mockClear()

  await act(() => send({ type: "ITEM.CLICK", value: "Malta", src: "item-select" }))
  await act(() => {})
  expect(api().inputValue).toBe("Malta")
  expect(onInputValueChange).toHaveBeenCalledOnce()
})

const newResults = combobox.collection({ items: ["Mali", "Malta"] })

test("Escape brings back a cleared value when results arrive before the owner closes", async () => {
  const { act, api, send, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "INPUT.CHANGE", value: "", src: "input-change" }))
  await act(() => send({ type: "INPUT.CHANGE", value: "Mal", src: "input-change" }))
  await act(() => send({ type: "LAYER.ESCAPE", src: "escape-key" }))
  await setProps({ collection: newResults })

  await setProps({ open: false })
  await act(() => {})
  expect(api().value).toEqual(["Togo"])
  expect(api().inputValue).toBe("Togo")
})

test("a click outside doesn't take focus back when results arrive before the owner closes", async () => {
  const { act, send, service, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "LAYER.INTERACT_OUTSIDE", src: "interact-outside", restoreFocus: false }))
  await setProps({ collection: newResults })

  await setProps({ open: false })
  await act(() => {})
  expect(service.state.get()).toBe("closed.idle")
})

test("typing after a refused Escape drops the request", async () => {
  const { act, api, send, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "INPUT.CHANGE", value: "", src: "input-change" }))
  await act(() => send({ type: "LAYER.ESCAPE", src: "escape-key" }))
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "M" }))
  await act(() => send({ type: "INPUT.CHANGE", value: "Mal", src: "input-change" }))

  await setProps({ open: false })
  await act(() => {})
  expect(api().value).toEqual([])
})

test("a refused pick brings back the label of an item that isn't in the results", async () => {
  const { act, api, send, setProps } = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "country",
      defaultOpen: true,
      value: ["Togo"],
      collection: combobox.collection({ items: ["Togo", "Malta"] }),
    },
  })

  await act(() => send({ type: "INPUT.CHANGE", value: "Mal", src: "input-change" }))
  await setProps({ value: ["Togo"], collection: newResults })
  await act(() => send({ type: "ITEM.CLICK", value: "Malta", src: "item-select" }))
  await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
  await act(() => {})

  expect(api().value).toEqual(["Togo"])
  expect(api().inputValue).toBe("Togo")
})

test("a press in the list after a refused click outside lets focus return", async () => {
  const { act, send, service, setProps } = await typeIntoOpenList()

  await act(() => send({ type: "LAYER.INTERACT_OUTSIDE", src: "interact-outside", restoreFocus: false }))
  window.dispatchEvent(new Event("pointerdown"))

  await setProps({ open: false })
  await act(() => {})
  expect(service.state.get()).toBe("closed.focused")
})
