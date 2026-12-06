import {
  isFunction,
  isMemberExpression,
  isTsWrapper,
  returnedExpression,
  specifierName,
  walk,
  type Node,
} from "../../lib/ast"
import { NON_MACHINE_PACKAGES } from "../data/packages"

const ZAG_PACKAGE = /^@zag-js\/([\w-]+)$/
const API_NAME = /api$/i
const ASYNC_LIST_HOOK = /^(?:use|create)AsyncList$/

/** The `@zag-js/*` package a declaration's source names, or `null` */
export function zagPackage(statement: Node): string | null {
  return ZAG_PACKAGE.exec(statement.source?.value ?? "")?.[1] ?? null
}

export function isAsyncListHook(node: Node): boolean {
  return node?.type === "CallExpression" && node.callee.type === "Identifier" && ASYNC_LIST_HOOK.test(node.callee.name)
}

/**
 * What a script imports from zag and where its machine apis live. Read-only: built once
 * before any pass edits the script.
 */
export class ScriptContext {
  /** Every `@zag-js/*` package imported */
  readonly imports = new Set<string>()
  /** Imported machine packages */
  readonly pkgs = new Set<string>()

  /** Local namespace or default import → package */
  private namespaces = new Map<string, string>()
  /** Local named import → its package and exported name */
  private named = new Map<string, { pkg: string; imported: string | undefined }>()

  // A name can hold different apis in different components of one file
  private apiVars = new Map<string, Set<string>>()
  private apiProps = new Map<string, Set<string>>()

  constructor(readonly ast: Node) {
    this.collectImports()
    this.collectApis()
  }

  /** The machine package when the script imports exactly one */
  get onlyMachine(): string | null {
    return this.pkgs.size === 1 ? [...this.pkgs][0] : null
  }

  namespacePkg(name: string): string | undefined {
    return this.namespaces.get(name)
  }

  /** `ns.machine` / `ns.connect`, or a named import of it */
  refPkg(node: Node, member: string): string | null {
    if (!node) return null

    if (isTsWrapper(node) || node.type === "TSNonNullExpression") return this.refPkg(node.expression, member)

    if (
      node.type === "MemberExpression" &&
      !node.computed &&
      node.object.type === "Identifier" &&
      node.property.name === member
    ) {
      return this.namespaces.get(node.object.name) ?? null
    }

    if (node.type === "Identifier") {
      const imported = this.named.get(node.name)
      if (imported?.imported === member) return imported.pkg
    }

    return null
  }

  /** `ns.Api`, `Partial<ns.Props>`, or a named import of the type */
  typePkg(type: Node, name: string): string | null {
    if (!type) return null
    if (type.type === "TSTypeAnnotation") return this.typePkg(type.typeAnnotation, name)
    if (type.type !== "TSTypeReference") return null

    const typeName = type.typeName

    if (typeName.type === "TSQualifiedName" && typeName.left.type === "Identifier" && typeName.right.name === name) {
      return this.namespaces.get(typeName.left.name) ?? null
    }

    if (typeName.type === "Identifier") {
      const imported = this.named.get(typeName.name)
      if (imported?.imported === name) return imported.pkg

      const params = type.typeParameters?.params ?? type.typeArguments?.params
      if (params?.length) return this.typePkg(params[0], name)
    }

    return null
  }

  /** `ns.connect(...)`, possibly wrapped in `computed`, `createMemo`, `$derived` or `useMemo` */
  connectPkg(node: Node, depth = 0): string | null {
    if (!node || depth > 3) return null

    if (node.type === "CallExpression") {
      const direct = this.refPkg(node.callee, "connect")
      if (direct) return direct

      const arg = node.arguments[0]
      if (isFunction(arg)) return this.connectPkg(returnedExpression(arg), depth + 1)
      return this.connectPkg(arg, depth + 1)
    }

    if (isTsWrapper(node)) return this.connectPkg(node.expression, depth + 1)
    return null
  }

  /** The packages whose api `node` is known to hold */
  resolveReceiver(node: Node): Set<string> | null {
    if (!node) return null

    if (node.type === "Identifier") return this.apiVars.get(node.name) ?? this.apiProps.get(node.name) ?? null

    if (isMemberExpression(node) && !node.computed) {
      // `api.value` in Vue
      if (node.property.name === "value" && node.object.type === "Identifier") {
        return this.apiVars.get(node.object.name) ?? null
      }
      return this.apiProps.get(node.property.name) ?? null
    }

    // `api()` in Solid
    if (node.type === "CallExpression" && node.callee.type === "Identifier" && node.arguments.length === 0) {
      return this.apiVars.get(node.callee.name) ?? null
    }

    return null
  }

  /** Named like an api (`api`, `menuApi`, `api.value`, `api()`) without being resolved to one */
  isApiLike(node: Node): boolean {
    if (!node) return false
    if (node.type === "Identifier") return API_NAME.test(node.name)

    if (isMemberExpression(node) && !node.computed) {
      return API_NAME.test(node.property.name) || (node.property.name === "value" && this.isApiLike(node.object))
    }

    if (node.type === "CallExpression" && node.arguments.length === 0) return this.isApiLike(node.callee)
    return false
  }

  private collectImports() {
    for (const statement of this.ast.program.body) {
      if (statement.type !== "ImportDeclaration") continue

      const pkg = zagPackage(statement)
      if (!pkg) continue

      this.imports.add(pkg)
      if (NON_MACHINE_PACKAGES.has(pkg)) continue
      this.pkgs.add(pkg)

      for (const spec of statement.specifiers) {
        if (spec.type === "ImportNamespaceSpecifier" || spec.type === "ImportDefaultSpecifier") {
          this.namespaces.set(spec.local.name, pkg)
        } else if (spec.type === "ImportSpecifier") {
          this.named.set(spec.local.name, { pkg, imported: specifierName(spec.imported) })
        }
      }
    }
  }

  private collectApis() {
    walk(this.ast.program, (node) => {
      if (node.type === "VariableDeclarator" && node.id.type === "Identifier") {
        const pkg =
          this.connectPkg(node.init) ??
          this.typePkg(node.id.typeAnnotation, "Api") ??
          (isAsyncListHook(node.init) ? "async-list" : null)
        if (pkg) addTo(this.apiVars, node.id.name, pkg)
      }

      if (node.type === "Identifier" && node.typeAnnotation) {
        const pkg = this.typePkg(node.typeAnnotation, "Api")
        if (pkg) addTo(this.apiVars, node.name, pkg)
      }

      if ((node.type === "TSPropertySignature" || node.type === "ObjectProperty") && node.key?.type === "Identifier") {
        const pkg = this.typePkg(node.typeAnnotation, "Api")
        if (pkg) addTo(this.apiProps, node.key.name, pkg)
      }
    })
  }
}

function addTo(map: Map<string, Set<string>>, name: string, pkg: string) {
  const set = map.get(name) ?? new Set<string>()
  set.add(pkg)
  map.set(name, set)
}
