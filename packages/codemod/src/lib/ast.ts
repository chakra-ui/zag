import { parse, type ParserPlugin } from "@babel/parser"

// Babel's node types are too strict for generic walking; nodes are read structurally
export type Node = any

export interface ParseOptions {
  typescript: boolean
  jsx: boolean
}

export function parseScript(code: string, options: ParseOptions): Node {
  const plugins: ParserPlugin[] = []
  if (options.typescript) plugins.push("typescript")
  if (options.jsx) plugins.push("jsx")
  return parse(code, { sourceType: "module", plugins, errorRecovery: true, allowReturnOutsideFunction: true })
}

const SKIP_KEYS = new Set(["loc", "start", "end", "extra", "leadingComments", "trailingComments", "innerComments"])

export type Visitor = (node: Node, parent: Node | null) => void

/** Depth-first, parents before children */
export function walk(node: Node, visit: Visitor, parent: Node | null = null): void {
  if (!isNode(node)) return
  visit(node, parent)

  for (const key in node) {
    if (SKIP_KEYS.has(key)) continue
    const value = node[key]
    if (Array.isArray(value)) {
      for (const child of value) walk(child, visit, node)
    } else {
      walk(value, visit, node)
    }
  }
}

export function isNode(value: unknown): value is Node {
  return !!value && typeof (value as Node).type === "string"
}

export function isFunction(node: Node): boolean {
  return (
    node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression" || node?.type === "ObjectMethod"
  )
}

export function isTsWrapper(node: Node): boolean {
  return node?.type === "TSAsExpression" || node?.type === "TSSatisfiesExpression"
}

export function isMemberExpression(node: Node): boolean {
  return node?.type === "MemberExpression" || node?.type === "OptionalMemberExpression"
}

/** The expression an arrow or function returns, or `null` */
export function returnedExpression(fn: Node): Node | null {
  if (fn.type === "ArrowFunctionExpression" && fn.body.type !== "BlockStatement") return fn.body

  const statements: Node[] = fn.body?.body ?? []
  for (const statement of statements) {
    if (statement.type === "ReturnStatement") return statement.argument
  }
  return null
}

/** The static name of an object or pattern property's key, or `null` when computed */
export function keyName(prop: Node): string | null {
  if (prop.computed || !prop.key) return null
  if (prop.key.type === "Identifier") return prop.key.name
  if (prop.key.type === "StringLiteral") return prop.key.value
  return null
}

export function isBooleanLiteral(node: Node): boolean {
  return node?.type === "BooleanLiteral"
}

/** A boolean or string literal's value, or `null` */
export function literalValue(node: Node): boolean | string | null {
  if (node?.type === "BooleanLiteral" || node?.type === "StringLiteral") return node.value
  return null
}

/** The name of an import or export specifier's side */
export function specifierName(node: Node): string | undefined {
  return node?.name ?? node?.value
}
