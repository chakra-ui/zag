// Components with custom `ids` are found by their part attributes, on the react-zag-custom-ids screen.
import assert from "node:assert/strict"
import { valueAt } from "./result.mjs"

export default async function ({ open, check }) {
  const { errors, run, list } = await open({ screen: "react-zag-custom-ids", agent: "" })
  const entryOf = async (label) => (await list()).find((entry) => entry.label === label)

  await check("a tab list's sections take their values from the triggers, not their ids", async () => {
    const sections = await entryOf("Sections")
    assert.deepEqual(sections.items, [
      { value: "general", label: "General" },
      { value: "billing", label: "Billing" },
    ])
  })

  await check("hidden inputs with custom ids aren't listed as fields", async () => {
    const fields = (await list()).filter((entry) => entry.kind === "field")
    assert.deepEqual(fields, [])
  })

  await check("a switch is named by its label", async () => {
    const alerts = await entryOf("Alerts")
    assert.equal(alerts.kind, "switch")
  })

  await check("a step on a closed tab opens the tab that holds it, and sets an item by its value", async () => {
    const result = await run({ ref: "Plan", action: "setValue", value: "Pro" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(valueAt(result, "Billing › Plan"), "pro")
    assert.equal(valueAt(result, "Sections"), "billing")
  })

  await check("the page threw no errors", async () => {
    assert.deepEqual(errors, [])
  })
}
