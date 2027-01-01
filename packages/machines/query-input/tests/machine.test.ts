// @vitest-environment jsdom

import { createGrammar, type Suggestion } from "@zag-js/utils/query"
import { createNormalizer, type PropTypes } from "@zag-js/types"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import { collection } from "../src/query-input.collection"
import { connect } from "../src/query-input.connect"
import { machine } from "../src/query-input.machine"
import type { QueryInputProps, SuggestionContext } from "../src/query-input.types"

const normalizeProps = createNormalizer((props) => props) as any

const grammar = createGrammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"] },
    author: { type: "text" },
  },
})

let current: VanillaMachine<any> | undefined

function setup(props: Partial<QueryInputProps<Suggestion>> = {}) {
  const requests: SuggestionContext[] = []

  const service = new VanillaMachine(machine as any, {
    id: "query",
    tokenize: grammar.tokenize,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context: SuggestionContext) {
      requests.push(context)
      service.updateProps({ collection: collection({ items: grammar.getSuggestions(context) }) })
    },
    ...props,
  })

  service.start()
  current = service

  const api = () => connect<PropTypes, Suggestion>(service.service as any, normalizeProps)
  const send = (event: Record<string, any>) => act(() => service.service.send(event as any))
  const type = (value: string) => send({ type: "INPUT.CHANGE", value, caret: value.length })
  const update = (next: Partial<QueryInputProps<Suggestion>>) => act(() => service.updateProps(next))

  return { api, send, type, update, requests }
}

/** Edits land on the next animation frame */
const FRAME = 16

async function act(fn: () => void) {
  fn()
  await vi.advanceTimersByTimeAsync(FRAME)
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  current?.stop()
  current = undefined
  vi.useRealTimers()
})

describe("query input / suggestions", () => {
  test("focus asks for suggestions and opens with them", async () => {
    const { api, send, requests } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    expect(requests).toHaveLength(1)
    expect(api().open).toBe(true)
    expect(api().collection.size).toBe(2)
  })

  test("typing updates the tokens and the request context", async () => {
    const { api, send, type, requests } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("is:op")
    expect(api().tokens.map((token) => token.type)).toEqual(["key", "value"])
    expect(requests.at(-1)?.activeToken?.value).toBe("op")
    expect(api().collection.items.map((item) => item.label)).toEqual(["open"])
  })

  test("a controlled value asks with the typed text before the parent updates", async () => {
    const { send, type, requests } = setup({ value: "" })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("au")
    expect(requests.at(-1)?.value).toBe("au")
    expect(requests.at(-1)?.activeToken?.value).toBe("au")
  })

  test("a new request aborts the previous one", async () => {
    const { send, type, requests } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("i")
    expect(requests[0].signal.aborted).toBe(true)
    expect(requests[1].signal.aborted).toBe(false)
  })

  test("moving the caret asks again for its position", async () => {
    const { api, send, type } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("is: bug")
    await send({ type: "CARET.CHANGE", caret: 3 })
    expect(api().collection.items.map((item) => item.label)).toEqual(["open", "closed"])
  })

  test("stays open while suggestions load", async () => {
    const { api, send, type } = setup({ loading: true })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("author:")
    expect(api().open).toBe(true)
    expect(api().collection.size).toBe(0)
  })

  test("shows the empty part when asked to", async () => {
    const { api, send, type } = setup({ showEmpty: true })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("author:")
    expect(api().open).toBe(true)
    expect(api().getEmptyProps().hidden).toBe(false)
  })

  test("closes when there are no suggestions", async () => {
    const { api, send, type } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("author:")
    expect(api().open).toBe(false)
  })
})

describe("query input / keyboard", () => {
  test("Enter on a key highlights its first value, so Enter again finishes it", async () => {
    const { api, send } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.ARROW_DOWN" })
    expect(api().highlightedValue).toBe("key:is")

    await send({ type: "INPUT.ENTER" })
    expect(api().value).toBe("is:")
    expect(api().highlightedValue).toBe("value:is:open")

    await send({ type: "INPUT.ENTER" })
    expect(api().value).toBe("is:open ")
    expect(api().highlightedValue).toBe(null)
  })

  test("picking an item that comes back first doesn't loop", async () => {
    const { api, send } = setup({
      applySuggestion: ({ value, item }) => ({ value: value + item.label, caret: (value + item.label).length }),
    })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.ARROW_DOWN" })
    await send({ type: "INPUT.ENTER" })
    expect(api().value).toBe("is")
    expect(api().highlightedValue).toBe(null)
  })

  test("typing cancels a queued suggestion edit", async () => {
    const onSuggestionSelect = vi.fn()
    const { api, send, type } = setup({ onSuggestionSelect })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.ARROW_DOWN" })

    await Promise.all([send({ type: "INPUT.ENTER" }), type("new text")])

    expect(api().value).toBe("new text")
    expect(onSuggestionSelect).not.toHaveBeenCalled()
  })

  test("ArrowUp wraps to the last suggestion", async () => {
    const { api, send } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.ARROW_DOWN" })
    await send({ type: "INPUT.ARROW_UP" })
    expect(api().highlightedValue).toBe("key:author")
  })

  test("Enter with nothing highlighted submits", async () => {
    const onSubmit = vi.fn()
    const { send, type } = setup({ onSubmit })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("is:open bug")
    await send({ type: "INPUT.ENTER" })
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ value: "is:open bug" }))
  })

  test("Escape keeps the popup closed until the text changes", async () => {
    const { api, send, type } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "LAYER.ESCAPE" })
    expect(api().open).toBe(false)

    await send({ type: "CARET.CHANGE", caret: 0 })
    expect(api().open).toBe(false)

    await type("i")
    expect(api().open).toBe(true)
  })

  test("blur closes and clears the highlight", async () => {
    const { api, send } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.ARROW_DOWN" })
    await send({ type: "INPUT.BLUR" })
    expect(api().open).toBe(false)
    expect(api().highlightedValue).toBe(null)
  })
})

describe("query input / value", () => {
  test("reports why the value changed", async () => {
    const onValueChange = vi.fn()
    const { send, type } = setup({ onValueChange })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("is:")
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: "is:", reason: "input-change" }))

    await send({ type: "ITEM.CLICK", value: "value:is:open" })
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: "is:open ", reason: "item-select" }),
    )

    await send({ type: "CLEAR_TRIGGER.CLICK", src: "clear-trigger" })
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: "", reason: "clear-trigger" }))
  })

  test("marks the query invalid once the bad token is finished", async () => {
    const { api, type, send } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("is:bogus")
    expect(api().invalid).toBe(false)

    await type("is:bogus ")
    expect(api().invalid).toBe(true)
  })

  test("marks a filter with a missing value invalid on blur", async () => {
    const { api, send, type } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await type("is:")
    expect(api().getInputProps()["aria-invalid"]).toBeUndefined()

    await send({ type: "INPUT.BLUR" })
    expect(api().getInputProps()["aria-invalid"]).toBe("true")
  })

  test("api.clear requests suggestions only for the cleared value", async () => {
    const { api, send, requests } = setup({ defaultValue: "is:" })
    await send({ type: "INPUT.FOCUS", caret: 3 })
    await act(() => api().clear())

    expect(api().value).toBe("")
    expect(requests.map((request) => request.value)).toEqual(["is:", ""])
  })

  test("the clear trigger requests suggestions only for the cleared value", async () => {
    const { api, send, requests } = setup({ defaultValue: "is:" })
    await send({ type: "INPUT.FOCUS", caret: 3 })
    await send({ type: "CLEAR_TRIGGER.CLICK", src: "clear-trigger" })

    expect(api().value).toBe("")
    expect(requests.map((request) => request.value)).toEqual(["is:", ""])
  })

  test("api.requestSuggestions asks again for the same text", async () => {
    const { api, send, requests } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await act(() => api().requestSuggestions())
    expect(requests).toHaveLength(2)
  })

  test("api.requestSuggestions waits for focus", async () => {
    const { api, send, requests } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.BLUR" })

    await act(() => api().requestSuggestions())
    expect(requests).toHaveLength(1)
    expect(requests[0].signal.aborted).toBe(true)

    await send({ type: "INPUT.FOCUS", caret: 0 })
    expect(requests).toHaveLength(2)
  })
})

describe("query input / review fixes", () => {
  test("enter on a disabled highlight submits instead of picking", async () => {
    const onSubmit = vi.fn()
    const items = grammar.getSuggestions({ value: "", caret: 0 })
    const disabled = collection({ items, isItemDisabled: (item) => item.label === "is" })
    const { api, send } = setup({ onSubmit, onSuggestionRequest: () => {}, collection: disabled })

    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "HIGHLIGHTED_VALUE.SET", value: "key:is" })
    await send({ type: "INPUT.ENTER" })

    expect(api().value).toBe("")
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test("a read-only input doesn't open on focus", async () => {
    const { api, send, requests } = setup({ readOnly: true })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    expect(api().open).toBe(false)
    expect(requests).toHaveLength(0)
  })

  test("a suggestion cannot change an input that became read-only while open", async () => {
    const onSuggestionSelect = vi.fn()
    const { api, send } = setup({ onSuggestionSelect })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    expect(api().open).toBe(true)
    await act(() => current!.updateProps({ readOnly: true }))

    await send({ type: "ITEM.CLICK", value: "key:is" })

    expect(api().value).toBe("")
    expect(onSuggestionSelect).not.toHaveBeenCalled()
  })

  test("a static collection opens on focus", async () => {
    const items = grammar.getSuggestions({ value: "", caret: 0 })
    const { api, send } = setup({ onSuggestionRequest: () => {}, collection: collection({ items }) })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    expect(api().open).toBe(true)
  })

  test("a new value prop while focused asks for suggestions again", async () => {
    const { send, requests } = setup({ value: "" })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await act(() => current!.updateProps({ value: "is:" }))
    expect(requests.at(-1)?.value).toBe("is:")
  })
})

describe("query input / controlled and async", () => {
  test("a refused setValue asks again for the text the owner kept", async () => {
    const { api, send, requests } = setup({ value: "is:" })
    await send({ type: "INPUT.FOCUS", caret: 3 })
    await act(() => api().setValue("author:"))
    expect(api().value).toBe("is:")
    expect(requests.map((request) => request.value)).toEqual(["is:", "author:", "is:"])
    expect(requests.at(-1)?.caret).toBe(3)
    expect(requests[1].signal.aborted).toBe(true)
  })

  test("a refused fallback suggestion restores the suggestions for the controlled value", async () => {
    const { api, send, requests } = setup({ value: "is:" })
    await send({ type: "INPUT.FOCUS", caret: 3 })

    await send({ type: "ITEM.CLICK", value: "value:is:open" })
    await act(() => {})

    expect(api().value).toBe("is:")
    expect(requests.map((request) => request.value)).toEqual(["is:", "is:open ", "is:"])
    expect(requests.at(-1)?.caret).toBe(3)
    expect(requests[1].signal.aborted).toBe(true)
    expect(api().collection.items.map((item) => item.label)).toEqual(["open", "closed"])
  })

  test("the pending highlight waits for async values", async () => {
    let pending: SuggestionContext | null = null
    const { api, send } = setup({
      onSuggestionRequest(context) {
        pending = context
        current!.updateProps({ loading: true, collection: collection<Suggestion>({ items: [] }) })
      },
    })
    const resolve = () =>
      act(() =>
        current!.updateProps({
          loading: false,
          collection: collection({ items: grammar.getSuggestions(pending!) }),
        }),
      )

    await send({ type: "INPUT.FOCUS", caret: 0 })
    await resolve()
    await send({ type: "INPUT.ARROW_DOWN" })
    await send({ type: "INPUT.ENTER" })
    // The edit fires `input` in a browser; here it lands through the fallback
    await resolve()

    expect(api().value).toBe("is:")
    expect(api().highlightedValue).toBe("value:is:open")
  })

  test("moving the caret in a read-only input doesn't ask", async () => {
    const { send, requests } = setup({ readOnly: true, defaultValue: "is:open" })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "CARET.CHANGE", caret: 3 })
    expect(requests).toHaveLength(0)
  })
})

describe("query input / settling", () => {
  test("an empty async result drops the pending highlight", async () => {
    let pending: SuggestionContext | null = null
    const { api, send } = setup({
      onSuggestionRequest(context) {
        pending = context
        current!.updateProps({ loading: true, collection: collection<Suggestion>({ items: [] }) })
      },
    })
    const resolve = (items: Suggestion[]) =>
      act(() => current!.updateProps({ loading: false, collection: collection({ items }) }))

    await send({ type: "INPUT.FOCUS", caret: 0 })
    await resolve(grammar.getSuggestions(pending!))
    await send({ type: "INPUT.ARROW_DOWN" })
    await send({ type: "INPUT.ENTER" })
    await resolve([])
    expect(api().open).toBe(false)

    // A different list later must not pick up the old pending highlight
    await send({ type: "CARET.CHANGE", caret: 0 })
    await resolve(grammar.getSuggestions({ value: "", caret: 0 }))
    expect(api().open).toBe(true)
    expect(api().highlightedValue).toBe(null)
  })

  test("typing after Escape reopens an unchanged list", async () => {
    const items = grammar.getSuggestions({ value: "", caret: 0 })
    const { api, send, type } = setup({ onSuggestionRequest: () => {}, collection: collection({ items }) })

    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "LAYER.ESCAPE" })
    expect(api().open).toBe(false)

    await type("x")
    expect(api().open).toBe(true)
  })
})

describe("query input / falsy items", () => {
  test("Enter inserts a numeric zero and reports the selected item", async () => {
    const onSuggestionSelect = vi.fn()
    const numbers = collection<any>({
      items: [0, 1],
      itemToValue: (item) => String(item),
      itemToString: (item) => String(item),
    })
    const { api, send } = setup({
      onSuggestionRequest: undefined,
      collection: numbers,
      applySuggestion: undefined,
      onSuggestionSelect,
    })

    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "HIGHLIGHTED_VALUE.SET", value: "0" })
    await send({ type: "INPUT.ENTER" })

    expect(api().value).toBe("0")
    expect(onSuggestionSelect).toHaveBeenCalledExactlyOnceWith({ item: 0, value: "0" })
  })
})

describe("query input / active descendant", () => {
  test("points at an item with an empty value", async () => {
    const items = collection<any>({
      items: [
        { value: "", label: "Any" },
        { value: "a", label: "A" },
      ],
      itemToValue: (item) => item.value,
      itemToString: (item) => item.label,
    })
    const { api, send } = setup({ onSuggestionRequest: () => {}, collection: items })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "HIGHLIGHTED_VALUE.SET", value: "" })
    expect(api().getInputProps()["aria-activedescendant"]).toBe(api().getItemProps({ item: items.items[0] }).id)
  })

  test("is left out while the popup is closed", async () => {
    const { api, send } = setup({ highlightedValue: "key:is" })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "LAYER.ESCAPE" })
    expect(api().getInputProps()["aria-activedescendant"]).toBeUndefined()
  })
})

describe("query input / field", () => {
  test("takes its label, descriptions and state from a field", () => {
    const { api } = setup({
      field: {
        labelId: "field-label",
        ariaDescribedby: "field-error",
        disabled: false,
        invalid: true,
        required: true,
        readOnly: false,
      },
    })

    const input = api().getInputProps()
    expect(input["aria-labelledby"]).toBe("field-label")
    expect(input["aria-describedby"]).toBe("field-error")
    expect(input["aria-invalid"]).toBe("true")
    expect(input.required).toBe(true)
  })
})

describe("query input / touch", () => {
  test("stays open when a tap moves focus into the popup", async () => {
    const { api, send } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    expect(api().open).toBe(true)

    await send({ type: "INPUT.BLUR", focusInContent: true })
    expect(api().open).toBe(true)
  })

  test("closes on a tap outside after focus moved into the popup", async () => {
    const { api, send } = setup()
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.BLUR", focusInContent: true })

    await send({ type: "LAYER.INTERACT_OUTSIDE" })
    expect(api().open).toBe(false)
  })
})

describe("query input / open state", () => {
  test("defaultOpen shows the list before focus", async () => {
    const { api, requests } = setup({ defaultOpen: true })
    await act(() => {})
    expect(requests).toHaveLength(1)
    expect(api().open).toBe(true)
    expect(api().focused).toBe(false)
  })

  test("defaultOpen closes on a click outside", async () => {
    const onOpenChange = vi.fn()
    const { api, send } = setup({ defaultOpen: true, onOpenChange })
    await send({ type: "LAYER.INTERACT_OUTSIDE" })
    expect(api().open).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith({ open: false })
  })

  test("focus with a controlled open asks the owner to open", async () => {
    const onOpenChange = vi.fn()
    const { api, send, update } = setup({ open: false, onOpenChange })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    expect(onOpenChange).toHaveBeenLastCalledWith({ open: true })
    expect(api().open).toBe(false)

    await update({ open: true })
    expect(api().open).toBe(true)
  })

  test("blur with a controlled open asks the owner to close", async () => {
    const onOpenChange = vi.fn()
    const { api, send, update } = setup({ open: true, onOpenChange })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.BLUR" })
    expect(onOpenChange).toHaveBeenLastCalledWith({ open: false })
    expect(api().open).toBe(true)

    await update({ open: false })
    expect(api().open).toBe(false)
  })

  test("Escape with a controlled open waits for the owner", async () => {
    const onOpenChange = vi.fn()
    const { api, send, update } = setup({ open: true, onOpenChange })
    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "LAYER.ESCAPE" })
    expect(api().open).toBe(true)

    await update({ open: false })
    expect(api().open).toBe(false)
    expect(api().focused).toBe(true)
  })

  test("inline stays open through blur, Escape, Enter and setOpen", async () => {
    const onSubmit = vi.fn()
    const onOpenChange = vi.fn()
    const { api, send } = setup({ inline: true, onSubmit, onOpenChange })
    await act(() => {})
    expect(api().open).toBe(true)

    await send({ type: "INPUT.FOCUS", caret: 0 })
    await send({ type: "INPUT.ARROW_DOWN" })
    await send({ type: "INPUT.ESCAPE" })
    expect(api().highlightedValue).toBe(null)

    await send({ type: "INPUT.ENTER" })
    expect(onSubmit).toHaveBeenCalledTimes(1)

    api().setOpen(false)
    await send({ type: "INPUT.BLUR" })
    expect(api().open).toBe(true)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  test("inline content isn't positioned", async () => {
    const { api } = setup({ inline: true })
    const style = api().getPositionerProps().style as Record<string, unknown>
    expect(style.position).toBeUndefined()
    expect(api().getContentProps()["data-inline"]).toBe("")
  })

  test("an item clicked while blurred is picked", async () => {
    const { api, send } = setup({ inline: true })
    await act(() => {})
    await send({ type: "ITEM.CLICK", value: api().collection.items[0].value })
    expect(api().value).toBe("is:")
  })
})
