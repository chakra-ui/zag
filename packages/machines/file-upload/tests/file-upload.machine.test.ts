// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import { connect } from "../src/file-upload.connect"
import { machine } from "../src/file-upload.machine"
import type { FileUploadProps } from "../src/file-upload.types"

function setup(props: Partial<FileUploadProps> = {}) {
  return startMachine({
    machine,
    connect: (service, normalize) => connect(service, normalize),
    props: { id: "upload", multiple: true, ...props },
  })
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

// The input is rendered by hand, after the machine starts, so the harness doesn't own it
afterEach(() => {
  document.body.innerHTML = ""
})

test("a hidden input rendered after the machine starts accepts picked files", async () => {
  const { api, act } = setup()
  const input = renderHiddenInput()

  await act(() => pickFiles(input, [new File(["a"], "late.txt", { type: "text/plain" })]))
  expect(api().acceptedFiles.map((file) => file.name)).toEqual(["late.txt"])
})

test("replacing a file with one that differs only in type fires change", async () => {
  const { api, act } = setup()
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
})
