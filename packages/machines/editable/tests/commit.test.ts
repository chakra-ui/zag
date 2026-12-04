// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/editable.connect"
import { machine } from "../src/editable.machine"
import type { EditableProps } from "../src/editable.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<EditableProps> = {}) {
  const service = new VanillaMachine(machine, { id: "editable", getValueText: () => "Jane Doe", ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  const getState = () => service.state.get()
  return { api, getState }
}

/** Runs an api call and waits for the machine to handle it */
async function act<T>(fn: () => T): Promise<T> {
  const result = fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
  return result
}

describe("@zag-js/editable single field", () => {
  test("editing fills the input with the text", async () => {
    const { api } = setup()
    await act(() => api().edit())
    expect(api().editingValue).toBe("")
    expect(api().inputValue).toBe("Jane Doe")
  })

  test("unchanged text ends editing without committing", async () => {
    const onCommit = vi.fn()
    const { api, getState } = setup({ onCommit })
    await act(() => api().edit())
    await act(() => api().commit())
    expect(getState()).toBe("preview")
    expect(onCommit).not.toHaveBeenCalled()
  })

  test("changed text commits", async () => {
    const onCommit = vi.fn()
    const { api } = setup({ onCommit })
    await act(() => api().edit())
    await act(() => api().setInputValue("Jane Smith"))
    await act(() => api().commit())
    expect(onCommit).toHaveBeenCalledWith({ value: "", text: "Jane Smith", reason: "script" })
  })

  test("cancel calls onCancel", async () => {
    const onCancel = vi.fn()
    const { api } = setup({ onCancel })
    await act(() => api().edit())
    await act(() => api().setInputValue("Other"))
    await act(() => api().cancel())
    expect(onCancel).toHaveBeenCalledWith({ value: "", reason: "script" })
  })

  test("validate returning false keeps editing", async () => {
    const onCommit = vi.fn()
    const { api, getState } = setup({ onCommit, validate: ({ text }) => text.trim() !== "" })
    await act(() => api().edit())
    await act(() => api().setInputValue(""))
    await act(() => api().commit())
    expect(getState()).toBe("edit")
    expect(onCommit).not.toHaveBeenCalled()
    expect(api().inputValue).toBe("")
  })

  test("setInputValue does nothing outside an edit", async () => {
    const { api } = setup()
    await act(() => api().setInputValue("Other"))
    expect(api().inputValue).toBe("")
  })

  test("validate is skipped for unchanged text", async () => {
    const validate = vi.fn(() => false)
    const { api, getState } = setup({ validate })
    await act(() => api().edit())
    await act(() => api().commit())
    expect(validate).not.toHaveBeenCalled()
    expect(getState()).toBe("preview")
  })
})

const names: Record<string, string> = { a: "Notes.txt", b: "Plan.pdf" }

describe("@zag-js/editable items", () => {
  test("editing an item loads its text and reports it on commit", async () => {
    const onCommit = vi.fn()
    const { api } = setup({ getValueText: (value) => names[value], onCommit })
    await act(() => api().edit({ value: "b" }))
    expect(api().editingValue).toBe("b")
    expect(api().inputValue).toBe("Plan.pdf")
    expect(api().isEditing("b")).toBe(true)
    expect(api().isEditing("a")).toBe(false)
    await act(() => api().setInputValue("Plan v2.pdf"))
    await act(() => api().commit())
    expect(onCommit).toHaveBeenCalledWith({ value: "b", text: "Plan v2.pdf", reason: "script" })
    expect(api().editingValue).toBe(null)
  })

  test("cancel reports the item", async () => {
    const onCancel = vi.fn()
    const { api } = setup({ getValueText: (value) => names[value], onCancel })
    await act(() => api().edit({ value: "a" }))
    await act(() => api().cancel())
    expect(onCancel).toHaveBeenCalledWith({ value: "a", reason: "script" })
  })

  test("text starts the edit with other text", async () => {
    const { api } = setup({ getValueText: (value) => names[value] })
    await act(() => api().edit({ value: "a", text: "N" }))
    expect(api().inputValue).toBe("N")
  })

  test("an item that can't be edited stays plain text", async () => {
    const { api, getState } = setup({ getValueText: (value) => names[value], canEdit: (value) => value !== "a" })
    expect(await act(() => api().edit({ value: "a" }))).toBe(false)
    expect(getState()).toBe("preview")
    expect(api().isEditable("a")).toBe(false)
    const preview = api().getPreviewProps({ value: "a" }) as Record<string, any>
    expect(preview.role).toBeUndefined()
    expect(preview.tabIndex).toBeUndefined()
  })

  test("an item's preview carries its value", async () => {
    const { api } = setup({ getValueText: (value) => names[value] })
    const preview = api().getPreviewProps({ value: "a" }) as Record<string, any>
    expect(preview["data-value"]).toBe("a")
  })

  test("controlled editingValue opens and switches items", async () => {
    const onEditingValueChange = vi.fn()
    const { api } = setup({ getValueText: (value) => names[value], editingValue: null, onEditingValueChange })
    await act(() => api().edit({ value: "a" }))
    expect(onEditingValueChange).toHaveBeenCalledWith({ editingValue: "a", reason: "script" })
  })
})
