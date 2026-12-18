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

  await check("the dialog's text fields are listed and filled, and its buttons stay with it", async () => {
    const entries = await list()
    assert.ok(
      entries.some((entry) => entry.kind === "field" && entry.label === "Name"),
      JSON.stringify(entries),
    )
    assert.ok(entries.some((entry) => entry.kind === "field" && entry.label === "Email"))
    assert.ok(!entries.some((entry) => entry.kind === "button" && entry.label === "Save profile"))
    const result = await run(
      { ref: "Name", action: "setValue", value: "Ada" },
      { ref: "Email", action: "setValue", value: "ada@example.com" },
    )
    assert.equal(result.ok, true, JSON.stringify(result.error))
  })

  await check("a select's list portaled outside the open modal isn't taken for disabled", async () => {
    const result = await run({ ref: "Role", action: "setValue", value: "Editor" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    const saved = await run({ ref: "Profile", action: "press", value: "Save profile" })
    assert.equal(saved.ok, true, JSON.stringify(saved.error))
    assert.deepEqual((await log()).saved, [{ name: "Ada", email: "ada@example.com", role: "Editor" }])
  })

  await check("a field the save refused shows its error, and the save goes through once it is fixed", async () => {
    const errorOn = (result, label) => Object.values(result.values).find((value) => value.label === label)?.error

    const refused = await run(
      { ref: "Edit profile", action: "press" },
      { ref: "Email", action: "setValue", value: "ada" },
      { ref: "Profile", action: "press", value: "Save profile" },
    )
    assert.equal(errorOn(refused, "Email"), "Enter a valid email")
    assert.equal((await list()).find((entry) => entry.label === "Email")?.error, "Enter a valid email")
    assert.equal(await isOpen(), true)

    const fixed = await run(
      { ref: "Email", action: "setValue", value: "ada@example.com" },
      { ref: "Profile", action: "press", value: "Save profile" },
    )
    assert.equal(fixed.ok, true, JSON.stringify(fixed.error))
    assert.equal((await log()).saved.length, 2)
  })

  await check("a near miss on a marked button asks the user once", async () => {
    await run({ ref: "Edit profile", action: "press" })
    const { asked, result } = await page.evaluate(async () => {
      const asked = []
      const allow = (step) => {
        asked.push(step.confirm ?? null)
        return true
      }
      const result = await window.__agent.run(
        { steps: [{ ref: "Profile", action: "press", value: "Delete" }] },
        { allow },
      )
      return { asked, result }
    })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.deepEqual(asked, [null, "Deletes the account"])
    assert.equal((await log()).deleted, 1)
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
}
