// How Zag's bridge reports a page whose closed tabs unmount: compact additions, remembered values,
// reopening a tab for a remembered field, removals and row changes.
import assert from "node:assert/strict"
import { valueAt, changeAt, movedTo, removedLabels } from "./result.mjs"
import { isCorrect } from "../harness/task.mjs"

export default async function ({ open, check, framework }) {
  const view = await open({ screen: `${framework}-zag`, agent: "", panels: "unmount" })
  const { run, list } = view

  await check("the first read lists only what's on the General tab", async () => {
    const labels = (await list()).map((entry) => entry.label)
    assert.deepEqual(labels.sort(), ["Project name", "Save settings", "Settings", "Visibility"])
  })

  await check(
    "opening a tab lists what came onto the page as one line each, and keeps the closed tab's values",
    async () => {
      const result = await run(
        { ref: "Project name", action: "setValue", value: "Atlas" },
        { ref: "Visibility", action: "setValue", value: "Internal" },
        { ref: "Settings", action: "setValue", value: "Members" },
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
      assert.equal(valueAt(result, "General › Project name"), "Atlas")
      assert.equal(valueAt(result, "General › Visibility"), "Internal")
    },
  )

  await check("a closed tab's fields show in the read as unmounted, with their values", async () => {
    const unmounted = (await list()).filter((entry) => entry.unmounted)
    assert.deepEqual(unmounted.map((entry) => [entry.label, entry.value]).sort(), [
      ["Project name", "Atlas"],
      ["Visibility", "Internal"],
    ])
  })

  await check("removals and row changes are reported even when a later step closes their tab", async () => {
    const result = await run(
      { ref: "Priya Shah", action: "press", value: "Make admin" },
      { ref: "Tom Becker", action: "press", value: "Remove" },
      { ref: "dialog", action: "press", value: "Remove" },
      { ref: "Project name", action: "setValue", value: "Atlas" },
      { ref: "Settings", action: "setValue", value: "Notifications" },
    )
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(movedTo(result, "Actions for Priya Shah"), "Priya Shah Admin")
    assert.deepEqual(removedLabels(result).sort(), ["Actions for Tom Becker", "Remove Tom Becker?"])
    // An earlier check set it to Atlas already, so the step says so once its tab is open again.
    assert.equal(
      result.done[3],
      'Project name is already "Atlas", so nothing changed.',
      "a remembered field reopens its tab",
    )
  })

  await check("a name nothing holds fails with what the closed places hold, and puts them back", async () => {
    const result = await run({ ref: "Push Deploy failures", action: "setChecked", value: true })
    assert.equal(result.ok, false)
    assert.match(result.error.message, /Behind closed places: .*Email: Deploy failures, Weekly digest, Mentions/)
    assert.match(result.error.message, /Members: /)
    assert.equal(valueAt(result, "Settings"), "notifications")
    assert.deepEqual(result.changed, [])
  })

  await check("a name that starts with a closed section's opens that section first", async () => {
    const result = await run({ ref: "Email Deploy failures", action: "setChecked", value: true })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(valueAt(result, "Notifications › Email › Deploy failures"), true)
  })

  await check("the task finishes and saves the right settings", async () => {
    const result = await run(
      { ref: "accordion", action: "open", value: "Email" },
      { ref: "Email Deploy failures", action: "setChecked", value: true },
      { ref: "Email Weekly digest", action: "setChecked", value: false },
      { ref: "Save settings", action: "press" },
    )
    assert.equal(result.ok, true, JSON.stringify(result.error ?? result.rejected))
    assert.equal(isCorrect(await view.saved()), true)
    assert.deepEqual(view.errors, [])
  })

  await view.page.close()

  // As an agent that plans from the task's words, with nothing on the page looked at first.
  const fresh = await open({ screen: `${framework}-zag`, agent: "", panels: "unmount" })
  await check(
    "the whole task runs in one act, finding what's behind closed tabs and sections, with a near miss of an item",
    async () => {
      const result = await fresh.run(
        { ref: "Project name", action: "setValue", value: "Atlas" },
        { ref: "Visibility", action: "setValue", value: "Internal" },
        // A near miss of the menu item "Make admin", as setValue on a menu.
        { ref: "Priya Shah", action: "setValue", value: "Admin" },
        { ref: "Tom Becker", action: "press", value: "Remove" },
        { ref: "dialog", action: "press", value: "Remove" },
        { ref: "Email notifications > Deploy failures", action: "setChecked", value: true },
        { ref: "Email > Weekly digest", action: "setChecked", value: false },
        { ref: "Save", action: "press" },
      )
      assert.equal(result.ok, true, JSON.stringify(result.error ?? result.rejected))
      assert.equal(isCorrect(await fresh.saved()), true)
      // What the search brought onto the page and the steps changed is reported, so there's nothing to check after.
      assert.equal(movedTo(result, "Actions for Priya Shah"), "Priya Shah Admin")
      assert.equal(changeAt(result, "Notifications › Email › Deploy failures")?.value, true)
      assert.equal(changeAt(result, "Notifications › Email › Weekly digest")?.value, false)
      assert.deepEqual(fresh.errors, [])
    },
  )
  await fresh.page.close()

  // The caller's allow, as from registerTools, decides every place a step opens to look for its component.
  const guarded = await open({ screen: `${framework}-zag`, agent: "", panels: "unmount" })
  const actWith = (refuse, ...steps) =>
    guarded.page.evaluate(
      async ([refuse, steps]) => {
        const asked = []
        const result = await window.__agent.run(
          { steps },
          {
            allow: (step) => {
              asked.push([step.action, step.value, step.kind])
              return !(step.action === "open" && step.value === refuse)
            },
          },
        )
        return { result, asked }
      },
      [refuse, steps],
    )

  await check("allow is asked before the search opens each place, and a refused one stays closed", async () => {
    const { result, asked } = await actWith("Members", { ref: "Priya Shah", action: "press", value: "Make admin" })
    assert.equal(result.ok, false)
    assert.ok(
      asked.some(([action, value, kind]) => action === "open" && value === "Members" && kind === "tabs"),
      JSON.stringify(asked),
    )
    assert.equal(valueAt(result, "Settings"), "general", "the search put back every tab it opened")
  })

  await check("a near miss is asked about and reported as what was really pressed", async () => {
    const { result, asked } = await actWith(null, { ref: "Priya Shah", action: "press", value: "Admin" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(result.done[0], 'press ["Make admin"] (asked "Admin") on Actions for Priya Shah')
    assert.ok(
      asked.some(([action, value]) => action === "press" && value === "Make admin"),
      JSON.stringify(asked),
    )
  })
  await guarded.page.close()

  const reader = await open({ screen: `${framework}-zag`, agent: "", panels: "unmount" })
  const queryWith = (input, answer) =>
    reader.page.evaluate(
      async ([input, answer]) => {
        const asked = []
        const controller = new AbortController()
        const result = await window.__agent.find(input, {
          signal: controller.signal,
          allow: (step) => {
            asked.push(step.value)
            if (answer === "cancel") {
              controller.abort()
              return new Promise(() => {})
            }
            return answer !== step.value
          },
        })
        return { result, asked }
      },
      [input, answer],
    )
  const tab = async () => (await reader.list()).find((entry) => entry.label === "Settings").value

  await check("find with includeClosed reads what closed tabs and sections hold, and puts them back", async () => {
    const { result, asked } = await queryWith({ text: "Weekly digest", includeClosed: true })
    assert.deepEqual(
      result.map((entry) => [entry.label, entry.sections, entry.checked, entry.unmounted]),
      [["Weekly digest", ["Notifications", "Email"], true, true]],
    )
    assert.ok(asked.includes("Notifications") && asked.includes("Email"), JSON.stringify(asked))
    assert.equal(await tab(), "general")
  })

  await check("find with includeClosed alone shows each place's first rows and counts the rest", async () => {
    const { result } = await queryWith({ includeClosed: true })
    const more = result.at(-1)
    assert.equal(more.ref, "more")
    assert.match(more.text[0], /^\d+ more not listed\. Narrow it with text\.$/)
    assert.ok(
      result.some((entry) => entry.unmounted && entry.sections?.includes("Members")),
      JSON.stringify(result),
    )
  })

  await check(
    "a place allow refuses isn't read, and a cancelled query returns an error and puts back what it opened",
    async () => {
      const refused = await queryWith({ text: "Weekly digest", includeClosed: true }, "Notifications")
      assert.deepEqual(refused.result, [])
      const cancelled = await queryWith({ text: "Weekly digest", includeClosed: true }, "cancel")
      assert.match(cancelled.result.error, /^Cancelled: open on Settings/)
      assert.equal(await tab(), "general")
    },
  )

  await check("the page threw no errors", async () => assert.deepEqual(reader.errors, []))
  await reader.page.close()
}
