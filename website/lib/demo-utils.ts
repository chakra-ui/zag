import { existsSync, readdirSync, readFileSync } from "fs"
import { basename, dirname, extname, join, resolve } from "path"

// The page around a demo; its theme comes from the same file the site loads
const pageStyle = `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

*,
*::before,
*::after {
  border: 0;
  border-style: solid;
  border-color: var(--demo-border);
}

body {
  min-height: 100dvh;
  padding: 24px;
  background-color: var(--demo-bg-page);
  color: var(--demo-fg);
}

#root {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
`

function getBaseStyle() {
  const theme = readFileSync(
    join(process.cwd(), "styles", "demo-theme.css"),
    "utf-8",
  )
  return `${theme}\n${pageStyle}`
}

const examplesDir = join(process.cwd(), "demos", "examples")

// The example's own file is renamed, so it can't clash with a helper of the same name
const entryFile = "example.tsx"

function findExampleFile(id: string) {
  const exportPattern = new RegExp(`export (function|const) ${id}\\b`)
  return readdirSync(examplesDir)
    .filter((file) => file.endsWith(".tsx"))
    .find((file) =>
      exportPattern.test(readFileSync(join(examplesDir, file), "utf-8")),
    )
}

function resolveLocalFile(fromDir: string, specifier: string) {
  const path = resolve(fromDir, specifier)
  if (extname(path) === ".css") return path
  return [`${path}.tsx`, `${path}.ts`].find((file) => existsSync(file))
}

// Copies a file into the project flat, with its local imports rewritten to match
function collectFile(
  path: string,
  name: string,
  files: Record<string, string>,
) {
  if (name in files) return
  files[name] = ""

  const code = readFileSync(path, "utf-8").replace(
    /from "(\.{1,2}\/[^"]+)"/g,
    (_, specifier: string) => {
      const target = resolveLocalFile(dirname(path), specifier)
      if (!target) throw new Error(`Cannot resolve ${specifier} in ${path}`)
      const targetName = basename(target)
      collectFile(target, targetName, files)
      return `from "./${targetName.replace(/\.tsx?$/, "")}"`
    },
  )

  files[name] = code
}

function getDependencies(files: Record<string, string>) {
  const packages = new Set<string>()
  for (const [name, code] of Object.entries(files)) {
    if (!/\.tsx?$/.test(name)) continue
    for (const [, specifier] of code.matchAll(/from "([^."][^"]*)"/g)) {
      const segments = specifier.split("/")
      packages.add(
        specifier.startsWith("@")
          ? segments.slice(0, 2).join("/")
          : segments[0],
      )
    }
  }
  packages.delete("react")
  return Array.from(packages).sort()
}

export async function getExampleDemo(id: string) {
  if (!/^\w+$/.test(id)) throw new Error(`Invalid example: ${id}`)

  const file = findExampleFile(id)
  if (!file) throw new Error(`Unknown example: ${id}`)

  const files: Record<string, string> = {}
  collectFile(join(examplesDir, file), entryFile, files)

  return {
    name: id,
    entry: entryFile.replace(/\.tsx$/, ""),
    baseStyle: getBaseStyle(),
    files,
    dependencies: getDependencies(files),
  }
}
