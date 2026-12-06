// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/file-upload.connect"
import { machine } from "../src/file-upload.machine"
import type { FileUploadProps } from "../src/file-upload.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<FileUploadProps> = {}) {
  const service = new VanillaMachine(machine, { id: "upload", multiple: true, ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, service }
}

function renderHiddenInput() {
  const input = document.createElement("input")
  input.type = "file"
  input.id = "upload:input"
  document.body.append(input)
  return input
}

function pickFiles(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, "files", { value: files, configurable: true })
  input.dispatchEvent(new Event("change", { bubbles: true }))
}

/** Waits for the machine to handle a call */
async function act(fn: () => void) {
  fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

afterEach(() => {
  document.body.innerHTML = ""
})

test("a hidden input rendered after the machine starts accepts picked files", async () => {
  const { api, service } = setup()
  const input = renderHiddenInput()

  await act(() => pickFiles(input, [new File(["a"], "late.txt", { type: "text/plain" })]))
  expect(api().acceptedFiles.map((file) => file.name)).toEqual(["late.txt"])
  service.stop()
})

test("replacing a file with one that differs only in type fires change", async () => {
  const { api, service } = setup()
  renderHiddenInput()
  const changes: string[] = []
  document.addEventListener("change", () =>
    changes.push(
      api()
        .acceptedFiles.map((file) => file.type)
        .join(),
    ),
  )

  await act(() => api().setFiles([new File(["a"], "a.txt", { type: "text/plain" })]))
  await act(() => api().setFiles([new File(["a"], "a.txt", { type: "application/pdf" })]))
  expect(changes).toEqual(["text/plain", "application/pdf"])
  service.stop()
})
