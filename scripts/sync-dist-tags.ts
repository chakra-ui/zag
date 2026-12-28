import { execFile, execFileSync } from "node:child_process"
import { promisify } from "node:util"
import { getWorkspacePackages } from "./get-packages"

const run = promisify(execFile)

const dryRun = process.argv.includes("--dry-run")

interface PackageInfo {
  versions: string | string[]
  "dist-tags": Record<string, string>
}

async function getPackageInfo(name: string): Promise<PackageInfo> {
  const { stdout } = await run("npm", ["view", name, "versions", "dist-tags", "--json"])
  return JSON.parse(stdout)
}

/**
 * Changesets publishes a package with only prereleases to `latest`, and leaves its `next` behind. Points `next` at the
 * current prerelease, and `latest` too until the package has a stable version.
 */
async function getOutdatedTags({ name, version }: { name: string; version: string }) {
  const info = await getPackageInfo(name)
  const versions = [info.versions].flat()
  const hasStable = versions.some((published) => !published.includes("-"))
  const tags = hasStable ? ["next"] : ["next", "latest"]
  return tags.filter((tag) => info["dist-tags"][tag] !== version).map((tag) => ({ name, version, tag }))
}

async function main() {
  const packages = (await getWorkspacePackages())
    .map((pkg) => pkg.manifest)
    .filter((manifest) => !manifest.private && manifest.version?.includes("-next."))
    .map((manifest) => ({ name: manifest.name!, version: manifest.version! }))

  const outdated = (await Promise.all(packages.map(getOutdatedTags))).flat()
  console.log(`${packages.length} packages checked, ${outdated.length} tags to update`)

  for (const { name, version, tag } of outdated) {
    console.log(`npm dist-tag add ${name}@${version} ${tag}`)
    if (dryRun) continue
    // npm may ask for two-factor confirmation, so it needs the terminal
    execFileSync("npm", ["dist-tag", "add", `${name}@${version}`, tag], { stdio: "inherit" })
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
