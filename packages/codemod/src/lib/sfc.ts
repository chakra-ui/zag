export interface ScriptBlock {
  start: number
  end: number
  typescript: boolean
  jsx: boolean
}

const SCRIPT_EXT = /\.(?:[cm]?[jt]sx?)$/
const SFC_EXT = /\.(?:vue|svelte|astro)$/
const TS_EXT = /\.[cm]?tsx?$/
const PLAIN_TS_EXT = /\.[cm]?ts$/

const ASTRO_FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/
const SCRIPT_TAG = /<script\b([^>]*)>([\s\S]*?)<\/script>/g
const LANG_ATTR = /\blang\s*=\s*["']?(\w+)/

export const isScriptFile = (filename: string) => SCRIPT_EXT.test(filename)

/** Vue, Svelte and Astro files: scripts embedded in markup */
export const isSfcFile = (filename: string) => SFC_EXT.test(filename)

/** The ranges of a file that hold script, with how to parse each */
export function getScriptBlocks(text: string, filename: string): ScriptBlock[] {
  if (isScriptFile(filename)) {
    return [{ start: 0, end: text.length, typescript: TS_EXT.test(filename), jsx: !PLAIN_TS_EXT.test(filename) }]
  }

  const blocks: ScriptBlock[] = []
  const isAstro = filename.endsWith(".astro")

  if (isAstro) {
    const frontmatter = ASTRO_FRONTMATTER.exec(text)
    if (frontmatter) {
      const start = frontmatter[0].indexOf("\n") + 1
      blocks.push({ start, end: start + frontmatter[1].length, typescript: true, jsx: false })
    }
  }

  for (const match of text.matchAll(SCRIPT_TAG)) {
    const lang = LANG_ATTR.exec(match[1])?.[1] ?? "js"
    const start = match.index! + match[0].indexOf(">") + 1
    blocks.push({
      start,
      end: start + match[2].length,
      typescript: lang.startsWith("ts") || isAstro,
      jsx: lang === "tsx" || lang === "jsx",
    })
  }

  return blocks
}

export function isInBlocks(blocks: ScriptBlock[], offset: number): boolean {
  return blocks.some((block) => offset >= block.start && offset < block.end)
}
