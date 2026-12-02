import { writeFileSync } from "fs"
import { basename, join } from "path"
import { ModuleKind, ModuleResolutionKind, Node, Project, SourceFile, Symbol, TypeChecker } from "ts-morph"
import { getMachinePackages } from "./get-packages"
import { pascalCase } from "scule"

function trimType(value: string) {
  return value
    .split("=>")
    .map((t) => t.replace(/import\(".*"\)\./, ""))
    .join("=>")
}

function getDefaultValue(property: Symbol) {
  const tags = property.getJsDocTags()
  const [defaultValue] = tags.find((tag) => tag.getName() === "default")?.getText() ?? []
  return defaultValue?.text
}

function getDescription(property: Symbol, typeChecker?: TypeChecker) {
  // TypeScript's own checker: it looks up inherited docs when a property has none
  const [description] = property.compilerSymbol.getDocumentationComment(typeChecker?.compilerObject)
  return description?.text
}

function getPropTypes(sourceFile: SourceFile | undefined, typeName: string, typeChecker?: TypeChecker) {
  if (!sourceFile) return {}

  const result: Record<string, { type: string; description: string; defaultValue: string | null }> = {}

  const contextType = sourceFile.getInterface(typeName)?.getType()

  contextType?.getProperties().forEach((property) => {
    const name = property.getName()
    const declaration = property.getValueDeclaration()

    // Prefer the declared annotation: ts-morph + TypeScript's checker can
    // collapse class-union aliases (e.g. `DateValue = CalendarDate | ...`)
    // down to `any` when computing the apparent property type. Reading the
    // annotation node directly preserves the authored signature.
    let type: string | undefined
    if (declaration && Node.isPropertySignature(declaration)) {
      const annotation = declaration.getTypeNode()?.getText()
      if (annotation) {
        type =
          declaration.hasQuestionToken() && !/\bundefined\b/.test(annotation) ? `${annotation} | undefined` : annotation
      }
    }
    type ??= declaration?.getType()?.getText()

    const defaultValue = getDefaultValue(property)
    const description = getDescription(property, typeChecker)

    if (type && description) {
      result[name] = { type: trimType(type), description, defaultValue }
    }
  })

  return result
}

async function main() {
  // matches the repo's tsconfig, so subpath exports like `@zag-js/dom-query/dismissable` resolve
  const project = new Project({
    compilerOptions: {
      module: ModuleKind.ESNext,
      moduleResolution: ModuleResolutionKind.Bundler,
    },
  })

  const typeChecker = project.getTypeChecker()

  const result: Record<string, any> = {}

  // sorted: package discovery order follows the filesystem, and it decides the key order of api.json
  const machines = (await getMachinePackages()).sort((a, b) => (a.dir < b.dir ? -1 : a.dir > b.dir ? 1 : 0))

  for (const { dir } of machines) {
    const baseDir = basename(dir)
    const glob = `${dir}/src/**/*.ts`

    const typesFilePath = `${dir}/src/${baseDir}.types.ts`

    project.addSourceFilesAtPaths(glob)

    const sourceFile = project.getSourceFile(typesFilePath)

    try {
      const ctxName = baseDir === "toast" ? "ToastStore" : `${pascalCase(baseDir)}Props`
      const propTypes = getPropTypes(sourceFile, ctxName, typeChecker)

      const apiName = baseDir === "toast" ? "ToastGroupApi" : `${pascalCase(baseDir)}Api`
      const apiTypes = getPropTypes(sourceFile, apiName, typeChecker)

      result[baseDir] = { api: apiTypes, context: propTypes }
    } catch {
      console.error("failed --------->", dir)
    }
  }

  const outPath = join(process.cwd(), "packages", "docs", "data", "api.json")

  writeFileSync(outPath, JSON.stringify(result, null, 2) + "\n")
}

main()
