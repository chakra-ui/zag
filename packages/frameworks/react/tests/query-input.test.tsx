// @vitest-environment jsdom

import { act, fireEvent, render } from "@testing-library/react"
import * as React from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import {
  collection,
  connect,
  machine,
  type CollectionItem,
  type Machine,
  type Props,
  type SuggestionContext,
} from "../../../machines/query-input/src"
import { normalizeProps, useMachine } from "../src"
import { flush } from "./render"

function QueryInput<T extends CollectionItem>(props: Omit<Props<T>, "id">) {
  const service = useMachine(machine as Machine<T>, { id: "query", positioning: { listeners: false }, ...props })
  const api = connect(service, normalizeProps)

  return (
    <form>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
      </div>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getListProps()}>
            {api.collection.items.map((item) => (
              <div key={api.getItemState({ item }).value} {...api.getItemProps({ item })}>
                {api.collection.stringifyItem(item)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  )
}

async function renderFocused(ui: React.ReactElement) {
  const view = render(ui)
  await flush()
  const input = view.getByRole("combobox") as HTMLInputElement
  await act(async () => input.focus())
  return { ...view, input }
}

async function nextFrame() {
  await act(async () => {
    vi.advanceTimersToNextFrame()
  })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  vi.useRealTimers()
})

test("Enter leaves form submission available when the highlighted suggestion is disabled", async () => {
  const onSubmit = vi.fn()
  const onSuggestionSelect = vi.fn()
  const items = collection({ items: [{ value: "blocked", label: "Blocked" }], isItemDisabled: () => true })
  const { input } = await renderFocused(
    <QueryInput
      collection={items}
      highlightedValue="blocked"
      onSubmit={onSubmit}
      onSuggestionSelect={onSuggestionSelect}
    />,
  )

  expect(fireEvent.keyDown(input, { key: "Enter" })).toBe(true)
  await flush()

  expect(onSubmit).toHaveBeenCalledTimes(1)
  expect(onSuggestionSelect).not.toHaveBeenCalled()
})

test("a rejected controlled input edit restores both the DOM value and its suggestions", async () => {
  const onValueChange = vi.fn()
  const onSuggestionRequest = vi.fn<(context: SuggestionContext) => void>()
  const { input } = await renderFocused(
    <QueryInput value="bug" onValueChange={onValueChange} onSuggestionRequest={onSuggestionRequest} />,
  )

  fireEvent.change(input, { target: { value: "fix" } })
  await flush()
  expect(onValueChange).toHaveBeenCalledWith(expect.objectContaining({ value: "fix", reason: "input-change" }))
  expect(onSuggestionRequest.mock.lastCall?.[0].value).toBe("fix")

  await nextFrame()

  expect(input.value).toBe("bug")
  expect(onSuggestionRequest.mock.calls.map(([request]) => request.value)).toEqual(["bug", "fix", "bug"])
  expect(onSuggestionRequest.mock.calls[1][0].signal.aborted).toBe(true)
})

test("a new controlled value updates the focused DOM input and its suggestions", async () => {
  const onSuggestionRequest = vi.fn<(context: SuggestionContext) => void>()
  const { input, rerender } = await renderFocused(<QueryInput value="bug" onSuggestionRequest={onSuggestionRequest} />)

  rerender(<QueryInput value="author:" onSuggestionRequest={onSuggestionRequest} />)
  await flush()

  expect(input.value).toBe("author:")
  expect(onSuggestionRequest.mock.calls.map(([request]) => request.value)).toEqual(["bug", "author:"])
  expect(onSuggestionRequest.mock.lastCall?.[0].caret).toBe(input.selectionStart)
  expect(onSuggestionRequest.mock.calls[0][0].signal.aborted).toBe(true)
})

test("a same-text native pick reports numeric zero and leaves the next keystroke as input-change", async ({
  onTestFinished,
}) => {
  const original = Object.getOwnPropertyDescriptor(document, "queryCommandSupported")
  Object.defineProperty(document, "queryCommandSupported", { configurable: true, value: () => true })
  onTestFinished(() => {
    if (original) Object.defineProperty(document, "queryCommandSupported", original)
    else Reflect.deleteProperty(document, "queryCommandSupported")
  })

  const onValueChange = vi.fn()
  const onSuggestionSelect = vi.fn()
  const items = collection({ items: [0], itemToValue: String, itemToString: String })
  const { input } = await renderFocused(
    <QueryInput
      defaultValue="0"
      collection={items}
      onValueChange={onValueChange}
      onSuggestionSelect={onSuggestionSelect}
    />,
  )

  fireEvent.keyDown(input, { key: "ArrowDown" })
  await flush()
  expect(fireEvent.keyDown(input, { key: "Enter" })).toBe(false)
  await flush()
  await nextFrame()

  expect(onSuggestionSelect).toHaveBeenCalledExactlyOnceWith({ item: 0, value: "0" })
  expect(onValueChange).not.toHaveBeenCalled()

  fireEvent.change(input, { target: { value: "01" } })
  await flush()
  expect(onValueChange).toHaveBeenCalledWith(expect.objectContaining({ value: "01", reason: "input-change" }))
})
