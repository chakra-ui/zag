import { describe, expect, test } from "vitest"
import { createApp, h, nextTick, ref } from "vue"
import { normalizeProps } from "../src"

const span = (children: string) => h("span", normalizeProps.element({ children }) as Record<string, unknown>)

describe("normalizeProps", () => {
  test("renders string children as text, not HTML", () => {
    const root = document.createElement("div")
    const app = createApp({
      render: () => span('<img src="x" onerror="alert(1)">'),
    })
    app.mount(root)

    const el = root.querySelector("span")!
    expect(el.querySelector("img")).toBeNull()
    expect(el.textContent).toBe('<img src="x" onerror="alert(1)">')
    app.unmount()
  })

  test("updates the text when children change", async () => {
    const root = document.createElement("div")
    const text = ref("first")
    const app = createApp({
      render: () => span(text.value),
    })
    app.mount(root)

    text.value = "second"
    await nextTick()

    expect(root.querySelector("span")!.textContent).toBe("second")
    app.unmount()
  })
})
