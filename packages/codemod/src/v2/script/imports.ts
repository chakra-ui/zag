import { specifierName, type Node } from "../../lib/ast"
import type { Editor } from "../../lib/editor"
import {
  EXPORT_RENAMES,
  NON_MACHINE_PACKAGES,
  PACKAGE_MOVES,
  REMOVED_PACKAGES,
  type PackageMove,
} from "../data/packages"
import { zagPackage } from "./context"
import type { Pass, VisitorPass } from "./pass"

/** Points imports and re-exports of moved packages at their new home, and renames changed exports */
export const migrateImports: Pass = (ctx, edit) => {
  const body: Node[] = ctx.ast.program.body

  for (const statement of body) {
    if (!isReExport(statement)) continue
    const pkg = zagPackage(statement)
    if (!pkg) continue
    noteRemovedPackage(edit, statement, pkg)
    moveDeclaration(edit, statement, pkg)
  }

  for (const statement of body) {
    if (statement.type !== "ImportDeclaration") continue
    const pkg = zagPackage(statement)
    if (!pkg) continue

    noteRemovedPackage(edit, statement, pkg)
    moveDeclaration(edit, statement, pkg)
    if (NON_MACHINE_PACKAGES.has(pkg)) continue
    renameImportedExports(edit, statement, pkg)
  }
}

/** `ns.resizeTriggerAxes` and `ns.ResizeTriggerAxis` */
export const migrateExportRefs: VisitorPass = (ctx, edit) => (node) => {
  if (node.type === "MemberExpression" && !node.computed && node.object.type === "Identifier") {
    const rename = findExportRename(ctx.namespacePkg(node.object.name), node.property.name)
    if (rename) edit.overwrite(node.property.start, node.property.end, rename.to)
  }

  if (node.type === "TSQualifiedName" && node.left.type === "Identifier") {
    const rename = findExportRename(ctx.namespacePkg(node.left.name), node.right.name)
    if (rename) edit.overwrite(node.right.start, node.right.end, rename.to)
  }
}

function findExportRename(pkg: string | undefined, name: string | undefined) {
  if (!pkg || !name) return undefined
  return EXPORT_RENAMES[pkg]?.find((rename) => rename.from === name)
}

function noteRemovedPackage(edit: Editor, statement: Node, pkg: string) {
  const message = REMOVED_PACKAGES[pkg]
  if (message) edit.note(statement, message)
}

function isReExport(statement: Node): boolean {
  const isExport = statement.type === "ExportNamedDeclaration" || statement.type === "ExportAllDeclaration"
  return isExport && !!statement.source
}

function renameImportedExports(edit: Editor, statement: Node, pkg: string) {
  for (const spec of statement.specifiers) {
    if (spec.type !== "ImportSpecifier") continue

    const rename = findExportRename(pkg, specifierName(spec.imported))
    if (!rename) continue

    // keep the local name: `{ handles }` becomes `{ placements as handles }`
    const isShorthand = spec.local.start === spec.imported.start
    if (isShorthand) edit.overwrite(spec.start, spec.end, `${rename.to} as ${spec.local.name}`)
    else edit.overwrite(spec.imported.start, spec.imported.end, rename.to)
  }
}

/* -----------------------------------------------------------------------------
 * Moved packages
 * -----------------------------------------------------------------------------*/

/** Rewrites the source, splitting the declaration when its names moved to different places */
function moveDeclaration(edit: Editor, statement: Node, pkg: string) {
  const moved = PACKAGE_MOVES[pkg]
  if (!moved) return

  const isImport = statement.type === "ImportDeclaration"
  const quote = edit.src(statement.source)[0]
  const specs: Node[] = statement.specifiers ?? []

  for (const spec of specs) {
    const name = exportedName(spec, isImport)
    if (name && moved.removed?.includes(name)) edit.note(spec, `@zag-js/${pkg}: \`${name}\` is removed in v2.`)
  }

  const namedSpecifier = isImport ? "ImportSpecifier" : "ExportSpecifier"
  const namedOnly = specs.length > 0 && specs.every((spec) => spec.type === namedSpecifier)

  if (!namedOnly) {
    edit.overwrite(statement.source.start, statement.source.end, `${quote}${moved.to}${quote}`)
    if (moved.split) {
      const elsewhere = moved.split.map((group) => `${group.names.join(", ")} → ${group.to}`).join("; ")
      edit.note(statement, `@zag-js/${pkg} moved to ${moved.to}, except ${elsewhere}.`)
    }
    return
  }

  const groups = new Map<string, string[]>()
  for (const spec of specs) {
    const target = targetOf(moved, exportedName(spec, isImport))
    groups.set(target, [...(groups.get(target) ?? []), specifierText(spec, isImport, moved)])
  }

  const keyword = declarationKeyword(statement, isImport)
  const semi = edit.src(statement).endsWith(";") ? ";" : ""
  const lines = [...groups].map(([to, names]) => `${keyword} { ${names.join(", ")} } from ${quote}${to}${quote}${semi}`)

  edit.overwrite(statement.start, statement.end, lines.join("\n"))
}

/** The name the package exports, on either side of `as` */
function exportedName(spec: Node, isImport: boolean): string | undefined {
  return isImport ? specifierName(spec.imported) : specifierName(spec.local)
}

function specifierText(spec: Node, isImport: boolean, moved: PackageMove): string {
  const name = exportedName(spec, isImport)
  const alias = isImport ? spec.local.name : specifierName(spec.exported)
  const typeKeyword = (isImport ? spec.importKind : spec.exportKind) === "type" ? "type " : ""
  const target = moved.renames?.find((rename) => rename.from === name)?.to ?? name

  return target === alias ? `${typeKeyword}${target}` : `${typeKeyword}${target} as ${alias}`
}

function targetOf(moved: PackageMove, name: string | undefined): string {
  return moved.split?.find((group) => !!name && group.names.includes(name))?.to ?? moved.to
}

function declarationKeyword(statement: Node, isImport: boolean): string {
  if (isImport) return statement.importKind === "type" ? "import type" : "import"
  return statement.exportKind === "type" ? "export type" : "export"
}
