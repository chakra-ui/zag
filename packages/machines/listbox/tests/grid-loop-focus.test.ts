// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as listbox from "../src"

const normalizeProps = createNormalizer((props) => props) as any

// a1 a2 a3
// b1 b2 b3
// c1 c2
const collection = listbox.gridCollection({
  items: ["a1", "a2", "a3", "b1", "b2", "b3", "c1", "c2"],
  columnCount: 3,
})

function setup(props: { loopFocus?: boolean; defaultHighlightedValue: string }) {
  const service = new VanillaMachine(listbox.machine, { id: "grid", collection, ...props })
  service.start()
  const api = () => listbox.connect(service.service, normalizeProps)

  function press(key: string) {
    const el = document.createElement("ul")
    document.body.append(el)
    el.addEventListener("keydown", (event) => api().getContentProps().onKeyDown(event))
    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    el.remove()
  }

  return { api, press }
}

describe("@zag-js/listbox grid loopFocus", () => {
  test("ArrowDown on the last row moves to the first row", async () => {
    const { api, press } = setup({ loopFocus: true, defaultHighlightedValue: "c2" })
    press("ArrowDown")
    await Promise.resolve()
    expect(api().highlightedValue).toBe("a2")
  })

  test("ArrowUp on the first row moves to the last row", async () => {
    const { api, press } = setup({ loopFocus: true, defaultHighlightedValue: "a2" })
    press("ArrowUp")
    await Promise.resolve()
    expect(api().highlightedValue).toBe("c2")

    // the last row has no third column, so its last item is highlighted
    const fromLastColumn = setup({ loopFocus: true, defaultHighlightedValue: "a3" })
    fromLastColumn.press("ArrowUp")
    await Promise.resolve()
    expect(fromLastColumn.api().highlightedValue).toBe("c2")
  })

  test("highlightNext and highlightPrevious loop the rows", async () => {
    const { api } = setup({ loopFocus: true, defaultHighlightedValue: "c1" })
    api().highlightNext()
    await Promise.resolve()
    expect(api().highlightedValue).toBe("a1")

    api().highlightPrevious()
    await Promise.resolve()
    expect(api().highlightedValue).toBe("c1")
  })

  test("without loopFocus, the first and last rows stay put", async () => {
    const down = setup({ defaultHighlightedValue: "c2" })
    down.press("ArrowDown")
    const up = setup({ defaultHighlightedValue: "a2" })
    up.press("ArrowUp")
    await Promise.resolve()
    expect(down.api().highlightedValue).toBe("c2")
    expect(up.api().highlightedValue).toBe("a2")
  })
})
