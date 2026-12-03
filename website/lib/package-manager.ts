export const packageManagers = ["npm", "pnpm", "yarn", "bun"] as const

export type PackageManager = (typeof packageManagers)[number]

const installPattern = /^npm (?:install|i)\b/
const execPattern = /^npx /

/** Rewrites an `npm install` or `npx` command for another package manager */
export function convertCommand(command: string, pm: PackageManager) {
  if (pm === "npm") return command

  if (installPattern.test(command)) {
    const args = command.replace(installPattern, "").trim()
    if (!args) return pm === "yarn" ? "yarn" : `${pm} install`
    return `${pm} add ${args}`
  }

  if (execPattern.test(command)) {
    const args = command.replace(execPattern, "")
    return pm === "bun" ? `bunx ${args}` : `${pm} dlx ${args}`
  }

  return command
}

const commandPattern =
  /^(?:npm (?:install|i)\b|npx |yarn add |pnpm add |bun add )/

/**
 * Reads the npm commands from an install code block, or `null` when the block
 * holds anything else. Alternate yarn/pnpm/bun lines and `# or` comments are dropped.
 */
export function parseInstallBlock(code: string): string[] | null {
  const lines = code
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))

  if (lines.length === 0 || !lines.every((line) => commandPattern.test(line))) {
    return null
  }

  const npm = lines.filter((line) => /^np[mx] /.test(line))
  if (npm.length > 0) return npm

  // Written for one other package manager only: normalize to npm
  return lines.map((line) =>
    line.replace(/^(?:yarn|pnpm|bun) add /, "npm install "),
  )
}
