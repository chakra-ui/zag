// A dialog an agent opens from its trigger and fills, on the react-zag-dialogs screen.
import assert from "node:assert/strict"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-dialogs", agent: "" })
  const { page, run, list } = view
  const log = () => page.evaluate(() => window.__log)
  const isOpen = () => page.evaluate(() => !!document.querySelector(".dialog"))

  await check("a closed dialog is listed by its trigger, and pressing it opens the dialog", async () => {
    const closed = (await list()).find((entry) => entry.label === "Edit profile")
    assert.equal(closed?.kind, "dialog")
    assert.equal(closed.open, false)
    const result = await run({ ref: "Edit profile", action: "press" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(await isOpen(), true)
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
}
