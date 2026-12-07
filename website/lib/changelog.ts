import fs from "node:fs"
import { join } from "node:path"

/** releases the changelog page shows in full; older ones are listed by series */
export const RECENT_RELEASES = 3

export interface ChangelogEntry {
  /** bold prefix, e.g. "Date Picker" or "Cascade Select, Combobox"; null when the bullet has none */
  label: string | null
  /** page slugs the label names, e.g. ["date-picker"] */
  slugs: string[]
  breaking: boolean
  /** markdown, one per change */
  items: string[]
}

export interface ChangelogSection {
  /** "Added", "Fixed", "Changed"; null when the release has no subheadings */
  title: string | null
  entries: ChangelogEntry[]
}

export interface ChangelogRelease {
  version: string
  /** anchor id, e.g. "v1-48-0" */
  id: string
  date: string
  sections: ChangelogSection[]
}

const VERSION_HEADING = /^## \[([^\]]+)\][^-]*-\s*(\S+)/
const SECTION_HEADING = /^### (.+)/
const LABEL = /^\*\*([^*]+?):?\*\*:?\s*(.*)$/
const BREAKING = /\s*\(breaking\)\s*$/i

// labels whose slug differs from the page slug
const slugAliases: Record<string, string> = {
  "i18n-utils": "i18n",
}

export function toSlug(name: string) {
  const slug = name
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  return slugAliases[slug] ?? slug
}

/** "Cascade Select, Combobox" -> ["cascade-select", "combobox"]; parentheticals are dropped */
export function labelSlugs(label: string) {
  return label
    .replace(/\([^)]*\)/g, "")
    .split(",")
    .map(toSlug)
    .filter(Boolean)
}

const indentOf = (line: string) => line.length - line.trimStart().length

/** Strips the bullet's two-space indent; a code block written at column 0 keeps its own indentation */
function dedent(lines: string[]) {
  let inFence = false
  let shift = 2
  return lines.map((line) => {
    const fence = line.trimStart().startsWith("```")
    if (fence && !inFence) shift = Math.min(2, indentOf(line))
    if (fence) inFence = !inFence
    const n = inFence || fence ? shift : 2
    return line.replace(new RegExp(`^ {0,${n}}`), "")
  })
}

/** Groups lines into top-level bullets. Lines before the first bullet are dropped; later non-bullet lines (code, paragraphs) stay with the bullet above. */
function splitBullets(lines: string[]) {
  const bullets: string[][] = []
  let inFence = false
  for (const line of lines) {
    if (line.trimStart().startsWith("```")) inFence = !inFence
    if (!inFence && line.startsWith("- ")) {
      bullets.push([line.slice(2)])
    } else {
      bullets.at(-1)?.push(line)
    }
  }
  return bullets.map((bullet) => bullet.join("\n").trim())
}

function parseEntry(bullet: string): ChangelogEntry {
  const [first, ...rest] = bullet.split("\n")
  const match = first.match(LABEL)
  if (!match) {
    return { label: null, slugs: [], breaking: false, items: [bullet] }
  }

  const rawLabel = match[1].trim()
  const label = rawLabel.replace(BREAKING, "")
  const body = dedent(rest)
  // "**Label**: text" is one change; a bare "**Label**" lists its changes as nested bullets
  const items = match[2]
    ? [[match[2], ...body].join("\n").trim()]
    : splitBullets(body)

  return {
    label,
    slugs: labelSlugs(label),
    breaking:
      BREAKING.test(rawLabel) ||
      items.some((item) => /^\*\*Breaking/i.test(item)),
    items,
  }
}

function parseSection(title: string | null, lines: string[]) {
  return {
    title,
    entries: splitBullets(lines).map(parseEntry),
  }
}

function parseRelease(heading: RegExpMatchArray, lines: string[]) {
  const version = heading[1]
  const sections: ChangelogSection[] = []
  let title: string | null = null
  let buffer: string[] = []

  const flush = () => {
    const section = parseSection(title, buffer)
    if (section.entries.length) sections.push(section)
  }

  for (const line of lines) {
    const match = line.match(SECTION_HEADING)
    if (match) {
      flush()
      title = match[1].trim()
      buffer = []
    } else {
      buffer.push(line)
    }
  }
  flush()

  return {
    version,
    id: `v${version.replace(/\./g, "-")}`,
    date: heading[2],
    sections,
  }
}

export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = []
  let heading: RegExpMatchArray | null = null
  let buffer: string[] = []

  for (const line of markdown.split(/\r?\n/)) {
    const match = line.match(VERSION_HEADING)
    if (match) {
      if (heading) releases.push(parseRelease(heading, buffer))
      heading = match
      buffer = []
    } else if (heading) {
      buffer.push(line)
    }
  }
  if (heading) releases.push(parseRelease(heading, buffer))

  return releases
}

export const releaseHref = (release: ChangelogRelease) =>
  `/overview/changelog/${release.version}`

export interface ReleaseSeries {
  /** e.g. "1.40 – 1.47" */
  label: string
  releases: ChangelogRelease[]
}

/** Groups releases by ten minor versions, e.g. 1.40 to 1.49 */
export function groupBySeries(releases: ChangelogRelease[]) {
  const groups = Map.groupBy(releases, (release) => {
    const [major, minor] = release.version.split(".").map(Number)
    return `${major}.${Math.floor(minor / 10)}`
  })
  return [...groups.values()].map((group): ReleaseSeries => {
    const minors = group.map((release) =>
      release.version.split(".").slice(0, 2).join("."),
    )
    const first = minors.at(-1)
    const last = minors[0]
    return {
      label: first === last ? `${first}` : `${first} – ${last}`,
      releases: group,
    }
  })
}

export function getRelease(version: string) {
  return getChangelog().find((release) => release.version === version)
}

export interface ComponentChange {
  release: ChangelogRelease
  section: string | null
  entry: ChangelogEntry
}

/** Entries that name `slug`, newest first */
export function changesFor(releases: ChangelogRelease[], slug: string) {
  const changes: ComponentChange[] = []
  for (const release of releases) {
    for (const section of release.sections) {
      for (const entry of section.entries) {
        if (entry.slugs.includes(slug)) {
          changes.push({ release, section: section.title, entry })
        }
      }
    }
  }
  return changes
}

/** The root CHANGELOG.md, without its title and intro */
export function getChangelogMarkdown() {
  const raw = fs.readFileSync(join(process.cwd(), "..", "CHANGELOG.md"), "utf8")
  return raw.slice(raw.indexOf("\n## ") + 1)
}

let cached: ChangelogRelease[] | undefined

/** Parsed once per server process */
export function getChangelog() {
  cached ??= parseChangelog(getChangelogMarkdown())
  return cached
}
