// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as tagsInput from "../src"

/** Shows two tags and edits the second one */
function setup(props: Partial<tagsInput.Props> = {}) {
  const onValueInvalid = vi.fn()
  const mounted = mountMachine({
    machine: tagsInput.machine,
    connect: tagsInput.connect,
    props: { id: "tags", editable: true, defaultValue: ["React", "Vue"], onValueInvalid, ...props },
    render(bind) {
      const root = document.createElement("div")
      const control = document.createElement("div")
      const input = document.createElement("input")
      const firstItem = document.createElement("span")
      const firstPreview = document.createElement("div")
      const item = document.createElement("span")
      const preview = document.createElement("div")
      const itemInput = document.createElement("input")
      bind(root, (api) => api.getRootProps())
      bind(control, (api) => api.getControlProps())
      bind(input, (api) => api.getInputProps())
      bind(firstItem, (api) => api.getItemProps({ index: 0, value: api.value[0] }))
      bind(firstPreview, (api) => api.getItemPreviewProps({ index: 0, value: api.value[0] }))
      bind(item, (api) => api.getItemProps({ index: 1, value: api.value[1] }))
      bind(preview, (api) => api.getItemPreviewProps({ index: 1, value: api.value[1] }))
      bind(itemInput, (api) => api.getItemInputProps({ index: 1, value: api.value[1] }))
      firstItem.append(firstPreview)
      item.append(preview, itemInput)
      control.append(firstItem, item, input)
      root.append(control)
      return { root, preview, itemInput }
    },
  })
  const { act, api, preview, itemInput } = mounted

  const editTag = async (text: string) => {
    await act(() => preview.dispatchEvent(new MouseEvent("dblclick", { bubbles: true })))
    itemInput.value = text
    await act(() => itemInput.dispatchEvent(new InputEvent("input", { bubbles: true })))
    await act(() => itemInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })))
  }

  return { api, editTag, onValueInvalid }
}

test("trims the edited tag", async () => {
  const { api, editTag } = setup()
  await editTag(" Solid ")
  expect(api().value).toEqual(["React", "Solid"])
})

test("refuses a duplicate that only differs by a trailing space", async () => {
  const { api, editTag, onValueInvalid } = setup()
  await editTag("React ")
  expect(api().value).toEqual(["React", "Vue"])
  expect(onValueInvalid).toHaveBeenCalledExactlyOnceWith({ reason: "duplicate", values: ["React"] })
})

test("saves a trimmed duplicate with allowDuplicates", async () => {
  const { api, editTag } = setup({ allowDuplicates: true })
  await editTag("React ")
  expect(api().value).toEqual(["React", "React"])
})

test("uses a custom normalizeValue", async () => {
  const { api, editTag } = setup({ normalizeValue: (value) => value.trim().toLowerCase() })
  await editTag("SOLID")
  expect(api().value).toEqual(["React", "solid"])
})

test("refuses a tag that fails validate", async () => {
  const { api, editTag, onValueInvalid } = setup({ validate: ({ inputValue }) => inputValue.length >= 3 })
  await editTag("ab")
  expect(api().value).toEqual(["React", "Vue"])
  expect(onValueInvalid).toHaveBeenCalledExactlyOnceWith({ reason: "invalid-tag", values: ["ab"] })
})

test("validates against the other tags", async () => {
  const validate = vi.fn(() => true)
  const { api, editTag } = setup({ validate })
  await editTag("Solid")
  expect(api().value).toEqual(["React", "Solid"])
  expect(validate).toHaveBeenCalledExactlyOnceWith({ inputValue: "Solid", value: ["React"] })
})

test("leaves an unchanged tag alone, even an invalid one", async () => {
  const { api, editTag, onValueInvalid } = setup({ validate: () => false })
  await editTag("Vue ")
  expect(api().value).toEqual(["React", "Vue"])
  expect(onValueInvalid).not.toHaveBeenCalled()
})
