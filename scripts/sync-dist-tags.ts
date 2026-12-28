import { execFileSync } from "node:child_process"
import { getWorkspacePackages } from "./get-packages"

const dryRun = process.argv.includes("--dry-run")

interface PackageInfo {
  versions: Record<string, unknown>
  "dist-tags": Record<string, string>
}

async function getPackageInfo(name: string) {
  const response = await fetch(`https://registry.npmjs.org/${name}`, {
    headers: { Accept: "application/vnd.npm.install-v1+json" },
  })
  if (!response.ok) throw new Error(`Could not read ${name} from npm: ${response.status}`)
  return (await response.json()) as PackageInfo
}

/**
 * Changesets publishes a package with only prereleases to `latest`, and leaves its `next` behind. Points `next` at the
 * current prerelease, and `latest` too until the package has a stable version.
 */
async function getOutdatedTags({ name, version }: { name: string; version: string }) {
  const info = await getPackageInfo(name)
  const hasStable = Object.keys(info.versions).some((published) => !published.includes("-"))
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
