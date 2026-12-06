import { codemods } from "./codemods"

export interface Args {
  /** Codemod name, unchecked */
  name: string | undefined
  paths: string[]
  dry: boolean
  diff: boolean
  force: boolean
  help: boolean
  unknown: string[]
}

const DRY_FLAGS = ["-d", "--dry", "--dry-run"]
const HELP_FLAGS = ["-h", "--help"]
const KNOWN_FLAGS = new Set([...DRY_FLAGS, ...HELP_FLAGS, "--no-diff", "--force"])

export function parseArgs(argv: string[]): Args {
  const [name, ...rest] = argv.filter((arg) => !arg.startsWith("-"))
  const flags = new Set(argv.filter((arg) => arg.startsWith("-")))
  const dry = DRY_FLAGS.some((flag) => flags.has(flag))

  return {
    name,
    paths: rest.length ? rest : ["."],
    dry,
    diff: dry && !flags.has("--no-diff"),
    force: flags.has("--force"),
    help: HELP_FLAGS.some((flag) => flags.has(flag)),
    unknown: [...flags].filter((flag) => !KNOWN_FLAGS.has(flag)),
  }
}

export function helpText(): string {
  const names = Object.values(codemods).map((codemod) => `  ${codemod.name.padEnd(16)}${codemod.description}`)

  return `Usage: zag-codemod <transform> [paths...] [options]

Transforms:
${names.join("\n")}

Options:
  -d, --dry-run   Show the changes as a diff without writing files
  --no-diff       With --dry-run, print only the list of files
  --force         Write even when files it would change have uncommitted changes
  -h, --help      Show this message

Examples:
  npx @zag-js/codemod v2 src --dry-run
  npx @zag-js/codemod v2 src styles
`
}
