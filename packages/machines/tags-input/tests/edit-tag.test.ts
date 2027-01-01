// @vitest-environment jsdom

import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { expect, onTestFinished, test, vi } from "vitest"
import * as tagsInput from "../src"

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

/** Shows two tags and edits the second one */
function setup(props: Partial<tagsInput.Props> = {}) {
  const root = document.createElement("div")
  const input = document.createElement("input")
  const firstItem = document.createElement("span")
  const firstPreview = document.createElement("div")
  const item = document.createElement("span")
  const preview = document.createElement("div")
  const itemInput = document.createElement("input")
  firstItem.append(firstPreview)
  item.append(preview, itemInput)
  root.append(firstItem, item, input)
  document.body.append(root)

  const machine = new VanillaMachine(tagsInput.machine, { id: "tags", defaultValue: ["React", "Vue"], ...props })
  const api = () => tagsInput.connect(machine.service, normalizeProps)

  const render = () => {
    const { value } = api()
    spreadProps(root, api().getRootProps())
    spreadProps(input, api().getInputProps())
    spreadProps(firstItem, api().getItemProps({ index: 0, value: value[0] }))
    spreadProps(firstPreview, api().getItemPreviewProps({ index: 0, value: value[0] }))
    spreadProps(item, api().getItemProps({ index: 1, value: value[1] }))
    spreadProps(preview, api().getItemPreviewProps({ index: 1, value: value[1] }))
    spreadProps(itemInput, api().getItemInputProps({ index: 1, value: value[1] }))
  }

  machine.subscribe(render)
  machine.start()
  render()
  onTestFinished(() => {
    machine.stop()
    root.remove()
  })

  const editTag = async (text: string) => {
    preview.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))
    await flush()
    itemInput.value = text
    itemInput.dispatchEvent(new InputEvent("input", { bubbles: true }))
    await flush()
    itemInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
    await flush()
  }

  return { api, editTag }
}

test("trims the edited tag", async () => {
  const { api, editTag } = setup()
  await editTag(" Solid ")
  expect(api().value).toEqual(["React", "Solid"])
})

test("refuses a duplicate that only differs by a trailing space", async () => {
  const { api, editTag } = setup()
  await editTag("React ")
  expect(api().value).toEqual(["React", "Vue"])
})

test("saves a trimmed duplicate with allowDuplicates", async () => {
  const { api, editTag } = setup({ allowDuplicates: true })
  await editTag("React ")
  expect(api().value).toEqual(["React", "React"])
})

test("uses a custom sanitizeValue", async () => {
  const { api, editTag } = setup({ sanitizeValue: (value) => value.trim().toLowerCase() })
  await editTag("SOLID")
  expect(api().value).toEqual(["React", "solid"])
})

test("a trailing space alone isn't a change", async () => {
  const onValueChange = vi.fn()
  const { api, editTag } = setup({ onValueChange })
  await editTag("Vue ")
  expect(api().value).toEqual(["React", "Vue"])
  expect(onValueChange).not.toHaveBeenCalled()
})
