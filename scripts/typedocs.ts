import { writeFileSync } from "fs"
import { basename, join } from "path"
import { ModuleKind, ModuleResolutionKind, Node, Project, SourceFile, Symbol, Type, TypeChecker } from "ts-morph"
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

type PropDoc = { type: string; description: string; defaultValue: string | null }

function getPropTypes(sourceFile: SourceFile | undefined, typeName: string, typeChecker?: TypeChecker) {
  if (!sourceFile) return {}
  return getTypeProps(sourceFile.getInterface(typeName)?.getType(), typeChecker)
}

function getTypeProps(contextType: Type | undefined, typeChecker?: TypeChecker) {
  const result: Record<string, PropDoc> = {}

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

// `getItemProps(props: ItemProps)` → { Item: { options } }, in the order the api declares them
function getParts(sourceFile: SourceFile | undefined, apiName: string, typeChecker?: TypeChecker) {
  const parts: Record<string, { description?: string; options: Record<string, PropDoc> }> = {}

  sourceFile
    ?.getInterface(apiName)
    ?.getType()
    .getProperties()
    .forEach((property) => {
      const match = property.getName().match(/^get(\w+)Props$/)
      if (!match) return

      const declaration = property.getValueDeclaration()
      const typeNode = declaration && Node.isPropertySignature(declaration) ? declaration.getTypeNode() : undefined
      const signature = Node.isMethodSignature(declaration) ? declaration : typeNode
      const params =
        signature && (Node.isFunctionTypeNode(signature) || Node.isMethodSignature(signature))
          ? signature.getParameters()
          : []

      parts[match[1]] = {
        description: getDescription(property, typeChecker),
        options: getTypeProps(params[0]?.getType(), typeChecker),
      }
    })

  return parts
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
      // the type names can case words differently than the folder, like `GridListApi` in `gridlist`
      const findName = (suffix: string) =>
        sourceFile
          ?.getInterfaces()
          .find((i) => i.getName().toLowerCase() === `${baseDir.replace(/-/g, "")}${suffix}`)
          ?.getName() ?? `${pascalCase(baseDir)}${suffix === "api" ? "Api" : "Props"}`

      const ctxName = baseDir === "toast" ? "ToastStore" : findName("props")
      const propTypes = getPropTypes(sourceFile, ctxName, typeChecker)

      const apiName = baseDir === "toast" ? "ToastGroupApi" : findName("api")
      const apiTypes = getPropTypes(sourceFile, apiName, typeChecker)
      const parts = getParts(sourceFile, apiName, typeChecker)
      // a toast's own parts live on the per-toast api
      if (baseDir === "toast") Object.assign(parts, getParts(sourceFile, "ToastApi", typeChecker))

      // props getters are documented per part
      for (const key of Object.keys(apiTypes)) {
        if (/^get\w+Props$/.test(key)) delete apiTypes[key]
      }

      result[baseDir] = { api: apiTypes, context: propTypes, parts }
    } catch {
      console.error("failed --------->", dir)
    }
  }

  const outPath = join(process.cwd(), "packages", "docs", "data", "api.json")

  writeFileSync(outPath, JSON.stringify(result, null, 2) + "\n")
}

main()
