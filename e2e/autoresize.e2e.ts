import { expect } from "@playwright/test"
import { test } from "./_test"
import { AutoresizeModel } from "./models/autoresize.model"

let I: AutoresizeModel

test.describe("autoresize / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutoresizeModel(page)
    await I.goto("/autoresize/basic")
  })

  test("should grow textarea height as content increases", async () => {
    const initialHeight = await I.getTextareaHeight()

    await I.typeInTextarea("line1\nline2\nline3\nline4\nline5\nline6")

    await I.seeTextareaGrew(initialHeight)
  })

  test("should grow textarea height when pasting multiline text", async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])

    const initialHeight = await I.getTextareaHeight()

    await I.pasteInTextarea("line1\nline2\nline3\nline4\nline5\nline6")

    await I.seeTextareaGrew(initialHeight)
  })
})

test.describe("autoresize / controlled", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new AutoresizeModel(page)
    await I.goto("/autoresize/controlled")
  })

  test("should sync typed value to state", async () => {
    await I.typeInTextarea("hello")

    await I.seeTextareaHasValue("hello")
    await I.seeStateValue("hello")
  })

  test("should sync pasted value to state", async () => {
    await I.pasteInTextarea("pasted text")

    await I.seeTextareaHasValue("pasted text")
    await I.seeStateValue("pasted text")
  })

  test("should update value after clear and retype same character", async () => {
    await I.typeInTextarea("a")
    await I.seeStateValue("a")

    await I.clear()
    await I.seeTextareaHasValue("")
    await I.seeStateValue("")

    await I.typeInTextarea("a")

    await I.seeTextareaHasValue("a")
    await I.seeStateValue("a")
  })

  test("should update value after clear and paste same text", async () => {
    await I.pasteInTextarea("a")
    await I.seeStateValue("a")

    await I.clear()
    await I.seeTextareaHasValue("")
    await I.seeStateValue("")

    await I.pasteInTextarea("a")

    await I.seeTextareaHasValue("a")
    await I.seeStateValue("a")
  })
})

test.describe("autoresize / scroll", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutoresizeModel(page)
    await I.goto("/autoresize/scroll")
  })

  test("keeps the scroll position while growing near the bottom", async () => {
    await I.typeInto({ label: "Message", value: "one\ntwo\nthree" })
    await I.moveCaretToStart("Message")
    await I.scrollToBottom()
    const scrollTop = await I.getScrollTop()

    await I.typeInto({ label: "Message", value: "zero\n" })
    await I.seeScrollTopAtLeast(scrollTop)

    await I.typeInto({ label: "Message", value: "first\n" })
    await I.seeScrollTopAtLeast(scrollTop)
  })

  test("shrinks back to its empty height", async () => {
    const emptyHeight = await I.getHeight("Message")
    await I.typeInto({ label: "Message", value: "one\ntwo\nthree" })
    await expect.poll(() => I.getHeight("Message")).toBeGreaterThan(emptyHeight)

    await I.clearTextarea("Message")
    await I.seeHeight({ label: "Message", height: emptyHeight })
  })

  test("shrinks back when the form resets", async () => {
    const emptyHeight = await I.getHeight("Message")
    await I.typeInto({ label: "Message", value: "one\ntwo\nthree" })
    await expect.poll(() => I.getHeight("Message")).toBeGreaterThan(emptyHeight)

    await I.reset()
    await I.seeHeight({ label: "Message", height: emptyHeight })
  })

  test("stops at a max-height in percent and scrolls inside", async () => {
    await I.typeInto({ label: "Notes", value: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10" })

    await I.seeHeight({ label: "Notes", height: 150 })
    await I.seeScrollsInside("Notes")
  })
})
