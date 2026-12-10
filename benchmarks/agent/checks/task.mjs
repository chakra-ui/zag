// The benchmark task through each screen's agent tools, in both panel modes.
import assert from "node:assert/strict"
import { valueAt, movedTo, removedLabels } from "./result.mjs"
import { isCorrect } from "../harness/task.mjs"

// Tab by tab, which every bridge can do whether closed panels unmount or stay.
async function tabByTab({ run, list }) {
  const results = [
    await run(
      { ref: "Project name", action: "setValue", value: "Atlas" },
      { ref: "Visibility", action: "setValue", value: "Internal" },
      { ref: "Settings", action: "setValue", value: "Members" },
    ),
    await run(
      { ref: "Priya Shah", action: "press", value: "Make admin" },
      { ref: "Tom Becker", action: "press", value: "Remove" },
      { ref: "dialog", action: "press", value: "Remove" },
      { ref: "Settings", action: "setValue", value: "Notifications" },
    ),
    await run({ ref: "accordion", action: "open", value: "Email" }),
  ]
  const email = (await list()).filter(
    (entry) => entry.kind === "switch" && /Deploy|Weekly/.test(entry.label) && !entry.sections?.includes("Slack"),
  )
  results.push(
    await run(...email.map((entry) => ({ ref: entry.ref, action: "setChecked", value: /Deploy/.test(entry.label) }))),
  )
  results.push(await run({ ref: "Save settings", action: "press" }))
  return results
}

export default async function ({ open, check, framework }) {
  for (const panels of ["keep", "unmount"]) {
    await check(`panels ${panels}: tab by tab saves the right settings`, async () => {
      const view = await open({ screen: `${framework}-zag`, agent: "", panels })
      const results = await tabByTab(view)
      results.forEach((result, index) =>
        assert.equal(result.ok, true, `run ${index}: ${JSON.stringify(result.error ?? result.rejected)}`),
      )
      assert.equal(isCorrect(await view.saved()), true)
      assert.deepEqual(view.errors, [])
      await view.page.close()
    })
  }

  await check("panels keep: the whole task in one run, with nothing to look up first", async () => {
    const view = await open({ screen: `${framework}-zag`, agent: "", panels: "keep" })
    const result = await view.run(
      { ref: "Project name", action: "setValue", value: "Atlas" },
      { ref: "Visibility", action: "setValue", value: "Internal" },
      { ref: "Priya Shah", action: "press", value: "Make admin" },
      { ref: "Tom Becker", action: "press", value: "Remove" },
      { ref: "dialog", action: "press", value: "Remove" },
      { ref: "Email Deploy failures", action: "setChecked", value: true },
      { ref: "Email Weekly digest", action: "setChecked", value: false },
    )
    assert.equal(result.ok, true, JSON.stringify(result.error ?? result.rejected))
    assert.equal(movedTo(result, "Actions for Priya Shah"), "Priya Shah Admin")
    assert.ok(removedLabels(result).includes("Actions for Tom Becker"))
    assert.equal(valueAt(result, "Notifications › Email › Deploy failures"), true)
    assert.equal(valueAt(result, "Notifications › Email › Weekly digest"), false)
    assert.equal(valueAt(result, "Notifications › Slack › Deploy failures"), true)
    assert.equal((await view.run({ ref: "Save settings", action: "press" })).ok, true)
    assert.equal(isCorrect(await view.saved()), true)
    assert.deepEqual(view.errors, [])
    await view.page.close()
  })
}
