// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { getAnnouncement } from "../src/toast.utils"

function renderRoot(html: string) {
  document.body.innerHTML = `<div id="a">${html}</div>`
  return document.getElementById("a")
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("toast / announcement", () => {
  test("reads string content", () => {
    expect(getAnnouncement({ title: "Saved", description: "All good" })).toBe("Saved. All good")
  })

  test("reads rich content from the rendered title and description", () => {
    const rootEl = renderRoot(`
      <div data-toast-title><strong>3 files</strong> uploaded</div>
      <div data-toast-description>To <em>Reports</em><span aria-hidden="true">→</span></div>
    `)
    const rich = { type: "rich" }
    expect(getAnnouncement({ title: rich, description: rich }, rootEl)).toBe("3 files uploaded. To Reports")
  })

  test("skips rich content that isn't rendered", () => {
    const rootEl = renderRoot(`<div data-toast-title>Saved</div>`)
    expect(getAnnouncement({ title: "Saved", description: { type: "rich" } }, rootEl)).toBe("Saved")
  })
})
