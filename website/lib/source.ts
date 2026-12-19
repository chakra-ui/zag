import fs from "node:fs"
import { join } from "node:path"
import type { MDXComponents } from "mdx/types"
import type { ComponentType, ReactNode } from "react"
import siteConfig from "site.config"
import {
  agents as agentEntries,
  blog as blogEntries,
  components as componentEntries,
  guides as guideEntries,
  overview as overviewEntries,
  snippets as snippetEntries,
  utilities as utilityEntries,
} from "../.source/server"
import { changesFor, getChangelog, RECENT_RELEASES } from "./changelog"
import { FRAMEWORKS, isFramework, type Framework } from "./framework-utils"

type Entry = (typeof componentEntries)[number]

export type DocBody = ComponentType<{ components?: MDXComponents }>

export interface TocItem {
  content: string
  slug: string
  lvl: number
}

/** Serializable page data. The MDX body is looked up separately with `getBody`. */
export interface Doc {
  _id: string
  slug: string
  title: string
  description: string
  /** sidebar label, falls back to the title */
  label?: string
  /** marks the page as new in the sidebar */
  new?: boolean
  /** overview and demo gallery group */
  group?: string
  package?: string
  editUrl: string
  pathname: string
  params: string[]
  npmUrl?: string
  sourceUrl?: string
  /** machine states and transitions as JSON, served from /public/machines */
  logicUrl?: string
  version?: string
  frontmatter: {
    title: string
    description: string
    slug: string
    toc: TocItem[]
  }
  body: { raw: string }
}

/** A component or utility page, which always has package links */
export type PackageDoc = Doc &
  Required<Pick<Doc, "npmUrl" | "version" | "sourceUrl">>

export interface Snippet {
  /** path under `data/snippets` without `.mdx`, e.g. `react/accordion/usage` */
  key: string
  /** `accordion/usage.mdx`, the id `<CodeSnippet id>` points at */
  id: string
  framework: string
  body: { raw: string }
}

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/

function readRaw(entry: { info: { fullPath: string } }) {
  return fs
    .readFileSync(entry.info.fullPath, "utf8")
    .replace(FRONTMATTER, "")
    .trim()
}

function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(nodeText).join("")
  if (typeof node === "object" && "props" in node) {
    return nodeText((node.props as { children?: ReactNode }).children)
  }
  return ""
}

// Docs pages have no H1 in the body, so the TOC starts at H2
function toToc(entry: Entry): TocItem[] {
  return entry.toc
    .filter((item) => item.depth >= 2)
    .map((item) => ({
      content: nodeText(item.title),
      slug: item.url.replace(/^#/, ""),
      lvl: item.depth,
    }))
}

function packageVersion(pkg?: string) {
  if (!pkg) return ""
  try {
    const file = fs.readFileSync(`node_modules/${pkg}/package.json`, "utf8")
    return JSON.parse(file).version
  } catch {
    return ""
  }
}

const repoRoot = [process.cwd(), join(process.cwd(), "..")].find((dir) =>
  fs.existsSync(join(dir, "packages")),
)

interface PackageInfo {
  dir: string
  exports: Record<string, unknown>
}

// workspace packages by npm name, e.g. "@zag-js/utils" -> packages/utilities/core
let packagesByName: Map<string, PackageInfo> | undefined
function findPackage(name: string) {
  if (!packagesByName) {
    packagesByName = new Map()
    for (const group of ["utilities", "machines"]) {
      const groupDir = repoRoot ? join(repoRoot, "packages", group) : ""
      if (!groupDir || !fs.existsSync(groupDir)) continue
      for (const pkg of fs.readdirSync(groupDir)) {
        const file = join(groupDir, pkg, "package.json")
        if (!fs.existsSync(file)) continue
        const json = JSON.parse(fs.readFileSync(file, "utf8"))
        packagesByName.set(json.name, {
          dir: `packages/${group}/${pkg}`,
          exports: json.exports ?? {},
        })
      }
    }
  }
  return packagesByName.get(name)
}

const exists = (path: string) =>
  !!repoRoot && fs.existsSync(join(repoRoot, path))

/**
 * Works out the repo path a utility page documents: the package's folder, the
 * subpath the page imports (`@zag-js/dom-query/press` -> `src/press`), and the
 * file named after the page when there is one (`format-number.ts`).
 */
function inferUtilitySource(pkgName: string, slug: string, raw: string) {
  const pkg = findPackage(pkgName)
  if (!pkg) return `packages/utilities/${pkgName.replace("@zag-js/", "")}`

  const prefix = `${pkgName}/`
  const subpaths = [
    ...new Set(
      [...raw.matchAll(/from "([^"]+)"/g)]
        .map((m) => m[1])
        .filter((spec) => spec.startsWith(prefix))
        .map((spec) => spec.slice(prefix.length)),
    ),
  ]
  const subpath =
    subpaths.find((sub) => slug === sub || slug.startsWith(`${sub}-`)) ??
    (subpaths.length === 1 ? subpaths[0] : undefined)

  const target = subpath ? pkg.exports[`./${subpath}`] : undefined
  if (typeof target !== "string") return pkg.dir

  const dir = `${pkg.dir}/${target.replace(/^\.\//, "").replace(/\/index\.ts$/, "")}`
  const file = `${dir}/${slug}.ts`
  return exists(file) ? file : dir
}

// `source` is a repo path: a file opens as a blob, a folder as a tree
function utilitySource(source: string) {
  const isFile = /\.[a-z]+$/.test(source)
  const base = isFile ? siteConfig.repo.blobUrl : siteConfig.repo.treeUrl
  const machine = source.match(/^packages\/machines\/([^/]+)$/)?.[1]
  return {
    sourceUrl: `${base}/${source}`,
    logicUrl: machine ? machineLogicUrl(machine) : undefined,
  }
}

// a diagram only helps when the machine moves between states
function machineLogicUrl(slug: string) {
  const file = join(process.cwd(), "public/machines", `${slug}.json`)
  if (!fs.existsSync(file)) return undefined
  const { states } = JSON.parse(fs.readFileSync(file, "utf8")) as {
    states: unknown[]
  }
  return states.length > 1 ? `/machines/${slug}.json` : undefined
}

export type Category =
  | "overview"
  | "guides"
  | "components"
  | "utilities"
  | "agents"

// headings the changelog components render outside the MDX body
function changelogToc(category: Category, slug: string): TocItem[] {
  if (category === "overview" && slug === "changelog") {
    const releases = getChangelog()
    return [
      ...releases.slice(0, RECENT_RELEASES).map((release) => ({
        content: release.version,
        slug: release.id,
        lvl: 2,
      })),
      { content: "Older releases", slug: "older-releases", lvl: 2 },
    ]
  }
  if (category === "components" || category === "utilities") {
    return changesFor(getChangelog(), slug).length
      ? [{ content: "Changelog", slug: "changelog", lvl: 2 }]
      : []
  }
  return []
}

const pathnames: Record<Category, string> = {
  overview: "/overview/[slug]",
  guides: "/guides/[slug]",
  components: "/components/[...slug]",
  utilities: "/utilities/[...slug]",
  agents: "/agents/[slug]",
}

function toDoc(entry: Entry, category: Category): Doc {
  const slug = entry.info.path.replace(/\.mdx$/, "")
  const dataPath = `${category}/${entry.info.path}`
  const packageSlug = entry.slugAlias ?? slug

  const doc: Doc = {
    _id: entry.info.fullPath,
    slug,
    title: entry.title,
    description: entry.description,
    label: entry.label,
    new: entry.new,
    group: entry.group,
    package: entry.package,
    editUrl: `${siteConfig.repo.editUrl}/${dataPath}`,
    pathname: pathnames[category],
    params: [category, slug],
    frontmatter: {
      title: entry.title,
      description: entry.description,
      slug: `/${category}/${slug}`,
      toc: [...toToc(entry), ...changelogToc(category, slug)],
    },
    body: { raw: readRaw(entry) },
  }

  if (category === "components") {
    doc.sourceUrl = `${siteConfig.repo.treeUrl}/packages/machines/${packageSlug}`
    doc.logicUrl = machineLogicUrl(packageSlug)
  }

  if (category === "utilities") {
    const source =
      entry.source ??
      inferUtilitySource(entry.package ?? "", slug, doc.body.raw)
    Object.assign(doc, utilitySource(source))
  }

  if (category === "components" || category === "utilities") {
    doc.npmUrl = entry.package
      ? `https://www.npmjs.com/package/${entry.package}`
      : ""
    doc.version = packageVersion(entry.package)
  }

  return doc
}

const entries: Record<Category, Entry[]> = {
  overview: overviewEntries,
  guides: guideEntries,
  components: componentEntries,
  utilities: utilityEntries,
  agents: agentEntries,
}

export const components = componentEntries.map(
  (e) => toDoc(e, "components") as PackageDoc,
)
export const overviews = overviewEntries.map((e) => toDoc(e, "overview"))
export const guides = guideEntries.map((e) => toDoc(e, "guides"))
export const utilities = utilityEntries.map(
  (e) => toDoc(e, "utilities") as PackageDoc,
)
export const agents = agentEntries.map((e) => toDoc(e, "agents"))

/** Every docs page by folder, for the docs tree */
export const docsByCategory: Record<Category, Doc[]> = {
  overview: overviews,
  guides,
  components,
  utilities,
  agents,
}

export const snippets: Snippet[] = snippetEntries.map((entry) => {
  const key = entry.info.path.replace(/\.mdx$/, "")
  const [framework, ...rest] = key.split("/")
  return {
    key,
    id: `${rest.join("/")}.mdx`,
    framework,
    body: { raw: readRaw(entry) },
  }
})

export function getBody(category: Category, slug: string) {
  const entry = entries[category].find((e) => e.info.path === `${slug}.mdx`)
  return entry?.body as DocBody | undefined
}

/**
 * The first paragraph under each heading, keyed by heading id ("" for the
 * intro), from the structured data fumadocs extracts at build time. Search uses it.
 */
export function getSectionText(category: Category | "blog", slug: string) {
  const list = category === "blog" ? blogEntries : entries[category]
  const entry = list.find((e) => e.info.path === `${slug}.mdx`)
  const sections = new Map<string, string>()
  for (const { heading = "", content } of entry?.structuredData.contents ??
    []) {
    if (!sections.has(heading)) sections.set(heading, content)
  }
  return sections
}

export function getSnippetBody(key: string) {
  const entry = snippetEntries.find((e) => e.info.path === `${key}.mdx`)
  return entry?.body as DocBody | undefined
}

function toParams(str: string | string[]) {
  const slug = Array.isArray(str) ? str : [str]
  return { params: { slug } }
}

export function extractParams(slug: string[]) {
  const parts = [...slug]
  const [first] = parts
  let result: Framework = "react"
  if (isFramework(first)) {
    result = first
    parts.shift()
  }
  return { framework: result, slug: parts.join("/") }
}

const firstSlug = (slug: string | string[]) =>
  Array.isArray(slug) ? slug[0] : slug

/* -----------------------------------------------------------------------------
 * Component
 * -----------------------------------------------------------------------------*/

export function getComponentPaths() {
  const paths: string[][] = []

  for (const doc of components) {
    paths.push([doc.slug])
    for (const framework of FRAMEWORKS) {
      paths.push([framework, doc.slug])
    }
  }

  return paths.map(toParams)
}

export function getComponentDoc(slug: string) {
  return components.find((doc) => doc.slug === slug)
}

/* -----------------------------------------------------------------------------
 * Overview
 * -----------------------------------------------------------------------------*/

export function getOverviewPaths() {
  return overviews.map((doc) => ({ slug: doc.slug }))
}

export function getOverviewDoc(slug: string | string[]) {
  return overviews.find((doc) => doc.slug === firstSlug(slug))
}

/* -----------------------------------------------------------------------------
 * Guide
 * -----------------------------------------------------------------------------*/

export function getGuidePaths() {
  return guides.map((doc) => ({ slug: doc.slug }))
}

export function getGuideDoc(slug: string | string[]) {
  return guides.find((doc) => doc.slug === firstSlug(slug))
}

/* -----------------------------------------------------------------------------
 * Agents
 * -----------------------------------------------------------------------------*/

export function getAgentPaths() {
  return agents.map((doc) => ({ slug: doc.slug }))
}

export function getAgentDoc(slug: string | string[]) {
  return agents.find((doc) => doc.slug === firstSlug(slug))
}

/* -----------------------------------------------------------------------------
 * Snippet
 * -----------------------------------------------------------------------------*/

export function getSnippetDoc(key: string) {
  return snippets.find((snippet) => snippet.key === key)
}

/* -----------------------------------------------------------------------------
 * Utility
 * -----------------------------------------------------------------------------*/

export function getUtilityPaths() {
  return utilities.map((doc) => ({ slug: doc.slug }))
}

export function getUtilityDoc(slug: string | string[]) {
  return utilities.find((doc) => doc.slug === firstSlug(slug))
}

export interface Author {
  name: string
  github: string
}

export interface Post {
  slug: string
  title: string
  description: string
  date: Date
  type: "article" | "release"
  featured?: boolean
  cover?: { label: string; glyph: string; foot: string }
  authors: Author[]
  readingTime: number
  toc: TocItem[]
}

/** Blog posts, newest first */
export const posts: Post[] = blogEntries
  .map((entry) => ({
    slug: entry.info.path.replace(/\.mdx$/, ""),
    title: entry.title,
    description: entry.description,
    date: entry.date,
    type: entry.type,
    featured: entry.featured,
    cover: entry.cover,
    authors: entry.authors,
    // 200 words a minute, same as the Panda blog
    readingTime: Math.max(
      1,
      Math.ceil(readRaw(entry).split(/\s+/).length / 200),
    ),
    toc: toToc(entry as unknown as Entry),
  }))
  .sort((a, b) => b.date.getTime() - a.date.getTime())

export function getPostBody(slug: string) {
  const entry = blogEntries.find((e) => e.info.path === `${slug}.mdx`)
  return entry?.body as DocBody | undefined
}
