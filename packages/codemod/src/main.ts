import { existsSync, writeFileSync } from "node:fs"
import { createInterface } from "node:readline/promises"
import { helpText, parseArgs, type Args } from "./args"
import { codemods, isCodemodName } from "./codemods"
import { ansiColors, formatDiff, noColors, type DiffColors } from "./diff"
import { uncommittedFiles } from "./git"
import { formatNotes } from "./lib/notes"
import { run, type FileReport } from "./run"

const MIGRATION_GUIDE = "https://zagjs.com/guides/migration"

export interface Io {
  cwd: string
  log: (line: string) => void
  error: (line: string) => void
  /** Whether a person is at the terminal, so we can ask and use colors */
  interactive: boolean
  confirm: (question: string) => Promise<boolean>
}

export function defaultIo(): Io {
  return {
    cwd: process.cwd(),
    log: (line) => console.log(line),
    error: (line) => console.error(line),
    interactive: Boolean(process.stdin.isTTY && process.stdout.isTTY),
    confirm: ask,
  }
}

/** Runs the CLI and returns its exit code */
export async function main(argv: string[], io: Io = defaultIo()): Promise<number> {
  const args = parseArgs(argv)

  if (args.unknown.length) {
    io.error(`Unknown option: ${args.unknown.join(", ")}\n`)
    io.error(helpText())
    return 1
  }

  if (args.help || !args.name) {
    io.log(helpText())
    return args.help ? 0 : 1
  }

  if (!isCodemodName(args.name)) {
    io.error(`Unknown transform "${args.name}". Available: ${Object.keys(codemods).join(", ")}`)
    return 1
  }

  const missing = args.paths.filter((path) => !existsSync(path))
  if (missing.length) {
    io.error(`Path not found: ${missing.join(", ")}`)
    return 1
  }

  // work out every change first, so nothing is written if the guard stops the run
  const reports = run({ transform: args.name, paths: args.paths, dry: true, cwd: io.cwd })
  const changed = reports.filter((report) => report.changed)

  if (!args.dry && !args.force) {
    const proceed = await guardUncommitted(io, changed)
    if (!proceed) return 1
  }

  if (!args.dry) {
    for (const report of changed) writeFileSync(report.path, report.code)
  }

  printSummary(io, args, reports)
  return 0
}

/* -----------------------------------------------------------------------------
 * Steps
 * -----------------------------------------------------------------------------*/

/** Stops before overwriting files with uncommitted changes, unless the person agrees */
async function guardUncommitted(io: Io, changed: FileReport[]): Promise<boolean> {
  if (!changed.length) return true

  const dirty = uncommittedFiles(
    changed.map((report) => report.path),
    io.cwd,
  )

  if (dirty === null) {
    io.log("Not in a git repository, so these changes can't be undone with git. Back up the files first.\n")
    return true
  }

  if (!dirty.length) return true

  io.error(
    `${plural(dirty.length, "file")} it would change ${dirty.length === 1 ? "has" : "have"} uncommitted changes:`,
  )
  for (const file of dirty) io.error(`  ${file}`)

  const proceed = io.interactive && (await io.confirm("\nOverwrite them anyway?"))
  if (!proceed) {
    io.error(
      "\nNothing was written. Commit or stash those changes first, so the codemod can be undone with git, or pass --force.",
    )
  }
  return proceed
}

function printSummary(io: Io, args: Args, reports: FileReport[]) {
  const changed = reports.filter((report) => report.changed)
  const colors: DiffColors = io.interactive && !process.env.NO_COLOR ? ansiColors : noColors

  for (const report of changed) {
    if (args.diff) {
      io.log(`${formatDiff(report.file, report.source, report.code, colors)}\n`)
    } else {
      io.log(`${args.dry ? "would update" : "updated"}  ${report.file}  (${plural(report.changes, "change")})`)
    }
  }
  io.log(`\n${plural(changed.length, "file")} ${args.dry ? "would change" : "changed"}.`)

  const notes = reports.flatMap((report) => formatNotes(report.file, report.notes))
  if (notes.length) {
    io.log(`\nReview by hand (${notes.length}):`)
    for (const line of notes) io.log(line)
  }

  if (args.dry && changed.length) io.log("\nDry run, nothing was written. Run again without --dry-run to apply.")
  io.log(`\nMigration guide: ${MIGRATION_GUIDE}`)
}

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

async function ask(question: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = await rl.question(`${question} (y/N) `)
    return /^y(es)?$/i.test(answer.trim())
  } finally {
    rl.close()
  }
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}
