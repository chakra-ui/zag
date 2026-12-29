import { expect, test, type Page } from "@playwright/test"
import { resolve } from "node:path"
import { build } from "vite"

// The helper runs in a real browser: jsdom has no `insertText`, and only the browser decides what a character is
const entry = resolve(__dirname, "../../../packages/utilities/dom-query/src/caret/edit.ts")

let script = ""

test.beforeAll(async () => {
  const result: any = await build({
    configFile: false,
    logLevel: "silent",
    build: { write: false, minify: false, lib: { entry, formats: ["iife"], name: "caretEdit" } },
  })
  script = (Array.isArray(result) ? result[0] : result).output[0].code
})

test.beforeEach(async ({ page }) => {
  await page.setContent(`<input aria-label="query" />`)
  await page.addScriptTag({ content: script })
})

interface Replacement {
  from: string
  to: string
}

/** Replaces the text natively, and reports every value the input saw along the way */
async function replace(page: Page, { from, to }: Replacement) {
  return page.evaluate(
    ({ from, to }) => {
      const input = document.querySelector("input")!
      input.value = from
      input.focus()

      const seen: string[] = []
      input.addEventListener("input", () => seen.push(input.value))

      const ok = (window as any).caretEdit.replaceInputText(input, to, to.length)
      return { ok, value: input.value, seen }
    },
    { from, to },
  )
}

test.describe("caret / replaceInputText", () => {
  test("replaces an emoji with one that shares its first half", async ({ page }) => {
    const result = await replace(page, { from: "a😀b", to: "a😁b" })
    expect(result).toEqual({ ok: true, value: "a😁b", seen: ["a😁b"] })
  })

  test("replaces an emoji's skin tone", async ({ page }) => {
    const result = await replace(page, { from: "a👍🏻b", to: "a👍🏽b" })
    expect(result).toEqual({ ok: true, value: "a👍🏽b", seen: ["a👍🏽b"] })
  })

  test("replaces a flag", async ({ page }) => {
    const result = await replace(page, { from: "a🇳🇬b", to: "a🇳🇴b" })
    expect(result).toEqual({ ok: true, value: "a🇳🇴b", seen: ["a🇳🇴b"] })
  })

  test("replaces a combining accent", async ({ page }) => {
    const result = await replace(page, { from: "café!", to: "cafè!" })
    expect(result).toEqual({ ok: true, value: "cafè!", seen: ["cafè!"] })
  })

  test("adds a combining accent to an existing letter", async ({ page }) => {
    const to = "cafe\u0301!"
    const result = await replace(page, { from: "cafe!", to })
    expect(result).toEqual({ ok: true, value: to, seen: [to] })
  })

  test("removes a combining accent and keeps the letter", async ({ page }) => {
    const to = "cafe!"
    const result = await replace(page, { from: "cafe\u0301!", to })
    expect(result).toEqual({ ok: true, value: to, seen: [to] })
  })

  test("replaces a person in a family emoji", async ({ page }) => {
    const result = await replace(page, { from: "a👨‍👩‍👧b", to: "a👨‍👩‍👦b" })
    expect(result).toEqual({ ok: true, value: "a👨‍👩‍👦b", seen: ["a👨‍👩‍👦b"] })
  })

  test("undoes a replaced emoji in one step", async ({ page }) => {
    await replace(page, { from: "a👍🏻b", to: "a👍🏽b" })
    await page.keyboard.press("ControlOrMeta+z")
    await expect(page.getByRole("textbox", { name: "query" })).toHaveValue("a👍🏻b")
  })
})
