// @vitest-environment jsdom

import { afterEach, expect, test } from "vitest"
import { trackFocusRecovery } from "../src/popup"

let stop: VoidFunction | undefined
afterEach(() => {
  stop?.()
  document.body.innerHTML = ""
})

function setup(options: Parameters<typeof trackFocusRecovery>[1] = {}) {
  document.body.innerHTML = `
    <button id="outside">outside</button>
    <div id="content" tabindex="-1">
      <div id="group"><button id="item">item</button></div>
      <button id="other">other</button>
    </div>`
  const get = (id: string) => document.getElementById(id) as HTMLElement
  const content = get("content")
  stop = trackFocusRecovery(content, options)
  return { content, get }
}

const settle = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))

test("removing the focused element returns focus to the content", async () => {
  const { content, get } = setup()
  get("item").focus()
  get("item").remove()
  await settle()

  expect(document.activeElement).toBe(content)
})

test("removing the focused element's parent returns focus to the content", async () => {
  const { content, get } = setup()
  get("item").focus()
  get("group").remove()
  await settle()

  expect(document.activeElement).toBe(content)
})

test("the fallback takes focus when it can", async () => {
  const { get } = setup({ getFallbackEls: () => [document.getElementById("other")] })
  get("item").focus()
  get("item").remove()
  await settle()

  expect(document.activeElement).toBe(get("other"))
})

test("a hidden fallback falls back to the content", async () => {
  const { content, get } = setup({ getFallbackEls: () => [document.getElementById("other")] })
  get("other").hidden = true
  get("item").focus()
  get("item").remove()
  await settle()

  expect(document.activeElement).toBe(content)
})

test("tracks the element a focus handler moves focus on to", async () => {
  const { content, get } = setup()
  content.addEventListener("focus", () => get("item").focus(), { once: true })
  content.focus()
  get("item").remove()
  await settle()

  expect(document.activeElement).toBe(content)
})

test("a deliberate blur isn't recovered", async () => {
  const { get } = setup()
  get("item").focus()
  get("item").blur()
  await settle()

  expect(document.activeElement).toBe(document.body)
})

test("focus moved outside isn't pulled back", async () => {
  const { get } = setup()
  get("item").focus()
  get("outside").focus()
  get("item").remove()
  await settle()

  expect(document.activeElement).toBe(get("outside"))
})

test("nothing is recovered after cleanup", async () => {
  const { get } = setup()
  get("item").focus()
  stop?.()
  stop = undefined
  get("item").remove()
  await settle()

  expect(document.activeElement).toBe(document.body)
})

test("recovers inside a shadow root", async () => {
  const host = document.body.appendChild(document.createElement("div"))
  const shadow = host.attachShadow({ mode: "open" })
  shadow.innerHTML = `<div id="content" tabindex="-1"><button id="item">item</button></div>`
  const content = shadow.getElementById("content")!
  stop = trackFocusRecovery(content)
  shadow.getElementById("item")!.focus()
  shadow.getElementById("item")!.remove()
  await settle()

  expect(shadow.activeElement).toBe(content)
})

test("focus moving on from a hidden element keeps its new target", async () => {
  const { get } = setup()
  get("item").focus()
  get("group").hidden = true
  get("other").focus()
  await settle()

  expect(document.activeElement).toBe(get("other"))
})
