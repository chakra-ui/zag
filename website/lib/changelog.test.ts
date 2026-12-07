import { describe, expect, test } from "vitest"
import {
  changesFor,
  groupBySeries,
  labelSlugs,
  parseChangelog,
  toSlug,
} from "./changelog"

const markdown = `# CHANGELOG

> intro

## [1.2.0](./#1.2.0) - 2026-11-13

### Added

- **Menu**: Add \`initialFocusEl\` prop to control focus
  when the menu opens.

### Fixed

- **Cascade Select, Combobox**: Fix the page scrolling.

- **Live Region**
  - Keep one element per region.
  - **Breaking change:** Regions no longer have an \`id\`.

  \`\`\`diff
  - document.querySelector("#a")
  + document.querySelector("[b]")
  \`\`\`

- Fix CJS build issues.

## [1.1.0](./#1.1.0) - 2026-10-01

- **Splitter (breaking)**: Redesign the machine.

\`\`\`ts
const a = {
  b: 1,
}
\`\`\`

- **Menu**: Fix focus.
`

describe("changelog", () => {
  const releases = parseChangelog(markdown)

  test("parses releases with dates and anchors", () => {
    expect(releases.map((r) => [r.version, r.date, r.id])).toEqual([
      ["1.2.0", "2026-11-13", "v1-2-0"],
      ["1.1.0", "2026-10-01", "v1-1-0"],
    ])
  })

  test("groups entries by section", () => {
    expect(releases[0].sections.map((s) => s.title)).toEqual(["Added", "Fixed"])
    expect(releases[1].sections.map((s) => s.title)).toEqual([null])
  })

  test("keeps a labelled change on one item, with its wrapped lines", () => {
    const [entry] = releases[0].sections[0].entries
    expect(entry.label).toBe("Menu")
    expect(entry.items).toEqual([
      "Add `initialFocusEl` prop to control focus\nwhen the menu opens.",
    ])
  })

  test("splits nested bullets and keeps code with the bullet above", () => {
    const entry = releases[0].sections[1].entries[1]
    expect(entry.label).toBe("Live Region")
    expect(entry.items).toHaveLength(2)
    expect(entry.items[1]).toContain("```diff")
    expect(entry.items[1]).toContain('- document.querySelector("#a")')
    expect(entry.breaking).toBe(true)
  })

  test("keeps unlabelled bullets", () => {
    const entry = releases[0].sections[1].entries[2]
    expect(entry.label).toBeNull()
    expect(entry.slugs).toEqual([])
    expect(entry.items).toEqual(["Fix CJS build issues."])
  })

  test("reads the breaking suffix and attaches top-level code", () => {
    const [entry] = releases[1].sections[0].entries
    expect(entry.label).toBe("Splitter")
    expect(entry.breaking).toBe(true)
    expect(entry.items[0]).toContain("const a = {\n  b: 1,\n}")
  })

  test("maps labels to page slugs", () => {
    expect(toSlug("Date Picker")).toBe("date-picker")
    expect(toSlug("TOC")).toBe("toc")
    expect(toSlug("ListCollection")).toBe("list-collection")
    expect(toSlug("I18n Utils")).toBe("i18n")
    expect(labelSlugs("Cascade Select, Combobox, Menu")).toEqual([
      "cascade-select",
      "combobox",
      "menu",
    ])
    expect(labelSlugs("Framework Adapters (React, Vue)")).toEqual([
      "framework-adapters",
    ])
  })

  test("finds a component's changes, newest first", () => {
    const changes = changesFor(releases, "menu")
    expect(changes.map((c) => [c.release.version, c.section])).toEqual([
      ["1.2.0", "Added"],
      ["1.1.0", null],
    ])
    expect(changesFor(releases, "combobox")).toHaveLength(1)
  })

  test("groups releases by ten minor versions", () => {
    const release = (version: string) => ({
      ...releases[0],
      version,
    })
    const series = groupBySeries(
      ["1.48.0", "1.40.1", "1.40.0", "1.39.0", "1.30.0", "1.2.0"].map(release),
    )
    expect(series.map((s) => [s.label, s.releases.length])).toEqual([
      ["1.40 – 1.48", 3],
      ["1.30 – 1.39", 2],
      ["1.2", 1],
    ])
  })
})
