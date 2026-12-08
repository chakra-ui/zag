// How Zag's bridge reports a page whose closed tabs unmount: compact additions, remembered values,
// reopening a tab for a remembered field, removals and row changes.
import assert from "node:assert/strict"
import { isCorrect } from "../harness/task.mjs"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag", agent: "", panels: "unmount" })
  const { act, snapshot } = view

  await check("the first snapshot lists only what's on the General tab", async () => {
    const labels = (await snapshot()).map((entry) => entry.label)
    assert.deepEqual(labels.sort(), ["Project name", "Save settings", "Settings", "Visibility"])
  })

  await check(
    "opening a tab lists what came onto the page as one line each, and keeps the closed tab's values",
    async () => {
      const result = await act(
        { ref: "Project name", action: "setValue", args: ["Atlas"] },
        { ref: "Visibility", action: "setValue", args: ["Internal"] },
        { ref: "Settings", action: "setValue", args: ["Members"] },
      )
      assert.equal(result.ok, true)
      assert.equal(result.added.length, 24)
      assert.ok(
        result.added.every((line) => typeof line === "string" && line.length < 60),
        result.added[0],
      )
      assert.ok(
        result.added.some((line) => line.endsWith("menu: Actions for Priya Shah [Make admin, Remove]")),
        "a menu's line lists its items",
      )
      assert.equal(result.removed, undefined, "a closed tab's fields aren't removed")
      assert.equal(result.values["General › Project name"], "Atlas")
      assert.equal(result.values["General › Visibility"], "Internal")
    },
  )

  await check("a closed tab's fields show in the snapshot as offPage, with their values", async () => {
    const offPage = (await snapshot()).filter((entry) => entry.offPage)
    assert.deepEqual(offPage.map((entry) => [entry.label, entry.value]).sort(), [
      ["Project name", "Atlas"],
      ["Visibility", "Internal"],
    ])
  })

  await check("removals and row changes are reported even when a later step closes their tab", async () => {
    const result = await act(
      { ref: "Priya Shah", action: "press", args: ["Make admin"] },
      { ref: "Tom Becker", action: "press", args: ["Remove"] },
      { ref: "dialog", action: "press", args: ["Remove"] },
      { ref: "Project name", action: "setValue", args: ["Atlas"] },
      { ref: "Settings", action: "setValue", args: ["Notifications"] },
    )
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(result.rows["Actions for Priya Shah"], "Priya Shah Admin")
    assert.deepEqual(result.removed.sort(), ["Actions for Tom Becker", "Remove Tom Becker?"])
    // An earlier check set it to Atlas already, so the step says so once its tab is open again.
    assert.equal(
      result.done[3],
      'Project name is already "Atlas", so nothing changed.',
      "a remembered field reopens its tab",
    )
  })

  await check("a name nothing holds fails with what the closed places hold, and puts them back", async () => {
    const result = await act({ ref: "Push Deploy failures", action: "setChecked", args: [true] })
    assert.equal(result.ok, false)
    assert.match(result.error.message, /Behind closed places: .*Email: Deploy failures, Weekly digest, Mentions/)
    assert.match(result.error.message, /Members: /)
    assert.equal(result.values["Settings"], "notifications")
    assert.deepEqual(result.changed, {})
  })

  await check("a name that starts with a closed section's opens that section first", async () => {
    const result = await act({ ref: "Email Deploy failures", action: "setChecked", args: [true] })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(result.values["Notifications › Email › Deploy failures"], true)
  })

  await check("the task finishes and saves the right settings", async () => {
    const result = await act(
      { ref: "accordion", action: "open", args: ["Email"] },
      { ref: "Email Deploy failures", action: "setChecked", args: [true] },
      { ref: "Email Weekly digest", action: "setChecked", args: [false] },
      { ref: "Save settings", action: "press" },
    )
    assert.equal(result.ok, true, JSON.stringify(result.error ?? result.rejected))
    assert.equal(isCorrect(await view.saved()), true)
    assert.deepEqual(view.errors, [])
  })

  await view.page.close()

  // As an agent that plans from the task's words, with nothing on the page looked at first.
  const fresh = await open({ screen: "react-zag", agent: "", panels: "unmount" })
  await check(
    "the whole task runs in one act, finding what's behind closed tabs and sections, with a near miss of an item",
    async () => {
      const result = await fresh.act(
        { ref: "Project name", action: "setValue", args: ["Atlas"] },
        { ref: "Visibility", action: "setValue", args: ["Internal"] },
        // A near miss of the menu item "Make admin", as setValue on a menu.
        { ref: "Priya Shah", action: "setValue", args: ["Admin"] },
        { ref: "Tom Becker", action: "press", args: ["Remove"] },
        { ref: "dialog", action: "press", args: ["Remove"] },
        { ref: "Email notifications > Deploy failures", action: "setChecked", args: [true] },
        { ref: "Email > Weekly digest", action: "setChecked", args: [false] },
        { ref: "Save", action: "press" },
      )
      assert.equal(result.ok, true, JSON.stringify(result.error ?? result.rejected))
      assert.equal(isCorrect(await fresh.saved()), true)
      // What the search brought onto the page and the steps changed is reported, so there's nothing to check after.
      assert.equal(result.rows["Actions for Priya Shah"], "Priya Shah Admin")
      assert.equal(result.changed["Notifications › Email › Deploy failures"], true)
      assert.equal(result.changed["Notifications › Email › Weekly digest"], false)
      assert.deepEqual(fresh.errors, [])
    },
  )
  await fresh.page.close()

  // The caller's allow, as from registerTools, decides every place a step opens to look for its component.
  const guarded = await open({ screen: "react-zag", agent: "", panels: "unmount" })
  const actWith = (refuse, ...steps) =>
    guarded.page.evaluate(
      async ([refuse, steps]) => {
        const asked = []
        const result = await window.__agent.act(
          { steps },
          {
            allow: (step) => {
              asked.push([step.action, step.args, step.component])
              return !(step.action === "open" && step.args[0] === refuse)
            },
          },
        )
        return { result, asked }
      },
      [refuse, steps],
    )

  await check("allow is asked before the search opens each place, and a refused one stays closed", async () => {
    const { result, asked } = await actWith("Members", { ref: "Priya Shah", action: "press", args: ["Make admin"] })
    assert.equal(result.ok, false)
    assert.ok(
      asked.some(([action, args, component]) => action === "open" && args[0] === "Members" && component === "tabs"),
      JSON.stringify(asked),
    )
    assert.equal(result.values["Settings"], "general", "the search put back every tab it opened")
  })

  await check("a near miss is asked about and reported as what was really pressed", async () => {
    const { result, asked } = await actWith(null, { ref: "Priya Shah", action: "press", args: ["Admin"] })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(result.done[0], 'press ["Make admin"] (asked "Admin") on Actions for Priya Shah')
    assert.ok(
      asked.some(([action, args]) => action === "press" && args[0] === "Make admin"),
      JSON.stringify(asked),
    )
  })
  await guarded.page.close()

  const reader = await open({ screen: "react-zag", agent: "", panels: "unmount" })
  const queryWith = (input, answer) =>
    reader.page.evaluate(
      async ([input, answer]) => {
        const asked = []
        const controller = new AbortController()
        const result = await window.__agent.query(input, {
          signal: controller.signal,
          allow: (step) => {
            asked.push(step.args[0])
            if (answer === "cancel") {
              controller.abort()
              return new Promise(() => {})
            }
            return answer !== step.args[0]
          },
        })
        return { result, asked }
      },
      [input, answer],
    )
  const tab = async () => (await reader.snapshot()).find((entry) => entry.label === "Settings").value

  await check("query with closed: true reads what closed tabs and sections hold, and puts them back", async () => {
    const { result, asked } = await queryWith({ text: "Weekly digest", closed: true })
    assert.deepEqual(
      result.map((entry) => [entry.label, entry.in, entry.checked, entry.offPage]),
      [["Weekly digest", ["Notifications", "Email"], true, true]],
    )
    assert.ok(asked.includes("Notifications") && asked.includes("Email"), JSON.stringify(asked))
    assert.equal(await tab(), "general")
  })

  await check("query with closed: true alone shows each place's first rows and counts the rest", async () => {
    const { result } = await queryWith({ closed: true })
    const more = result.at(-1)
    assert.equal(more.ref, "more")
    assert.match(more.text[0], /^\d+ more\. Use text to find them\.$/)
    assert.ok(
      result.some((entry) => entry.offPage && entry.in?.includes("Members")),
      JSON.stringify(result),
    )
  })

  await check(
    "a place allow refuses isn't read, and a cancelled query returns an error and puts back what it opened",
    async () => {
      const refused = await queryWith({ text: "Weekly digest", closed: true }, "Notifications")
      assert.deepEqual(refused.result, [])
      const cancelled = await queryWith({ text: "Weekly digest", closed: true }, "cancel")
      assert.match(cancelled.result.error, /^Cancelled: open on Settings/)
      assert.equal(await tab(), "general")
    },
  )

  await check("the page threw no errors", async () => assert.deepEqual(reader.errors, []))
  await reader.page.close()
}
