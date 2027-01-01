// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as dialog from "../src"

function setup() {
  const mounted = mountMachine({
    machine: dialog.machine,
    connect: (service, normalize) => dialog.connect(service, normalize),
    props: { id: "settings", defaultOpen: true },
    render(bind) {
      const root = document.createElement("div")
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      const title = document.createElement("h2")
      bind(title, (api) => api.getTitleProps())
      return { root, content, title }
    },
  })

  const nextFrame = () => mounted.act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))

  return { ...mounted, nextFrame }
}

test("a title that renders after the dialog opens names it", async () => {
  const { content, title, nextFrame } = setup()
  await nextFrame()
  expect(content.getAttribute("aria-labelledby")).toBeNull()

  content.append(title)
  await nextFrame()

  expect(content.getAttribute("aria-labelledby")).toBe(title.id)
})
