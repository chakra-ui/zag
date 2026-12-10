import { describe, expect, test } from "vitest"
import { portal } from "../src"

describe("portal action", () => {
  test("keeps focus inside the node when updated with new props", () => {
    const node = document.createElement("div")
    const input = node.appendChild(document.createElement("input"))
    const action = portal(node, { disabled: false })

    input.focus()
    action.update({ disabled: false })

    expect(node.parentNode).toBe(document.body)
    expect(document.activeElement).toBe(input)
    action.destroy()
  })

  test("moves the node when the container changes", () => {
    const node = document.createElement("div")
    const container = document.body.appendChild(document.createElement("section"))
    const action = portal(node, {})

    action.update({ container })

    expect(node.parentNode).toBe(container)
    action.destroy()
    container.remove()
  })
})
