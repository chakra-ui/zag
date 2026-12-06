import { isFunction, isTsWrapper, keyName, returnedExpression, type Node } from "../../lib/ast"
import type { Editor } from "../../lib/editor"
import { CHANGED_DEFAULTS, changedDefaultMessage } from "../data/props"
import { isAsyncListHook } from "./context"
import type { VisitorPass } from "./pass"
import { OBJECT_RULES, PROP_RULES, type PropsState } from "./prop-rules"

/**
 * Finds machine props objects and applies the prop rules to each:
 * `useMachine(x.machine, props)`, `x.machine(props)`, `new VanillaMachine(x.machine, props)`,
 * `useAsyncList(props)` and objects typed as `x.Props`.
 */
export const migrateProps: VisitorPass = (ctx, edit) => {
  const state: PropsState = {
    handled: new Set(),
    rewrittenModals: new Set(),
    mergedDismissFlags: new Set(),
  }

  const apply = (pkg: string, obj: Node) => applyRules(edit, state, pkg, obj)

  const fromCall = (pkg: string, arg: Node, call: Node) => {
    const obj = propsObject(arg)
    if (obj) return apply(pkg, obj)

    // props the codemod can't see may leave out a prop whose default changed
    const changed = CHANGED_DEFAULTS[pkg]
    if (changed && arg) edit.note(call, changedDefaultMessage(changed))
  }

  return (node) => {
    if (node.type === "CallExpression" || node.type === "NewExpression") {
      const [first, second] = node.arguments

      const machineArgPkg = ctx.refPkg(first, "machine")
      if (machineArgPkg && (isUseMachine(node.callee) || node.type === "NewExpression")) {
        fromCall(machineArgPkg, second, node)
        return
      }

      const calledPkg = node.type === "CallExpression" ? ctx.refPkg(node.callee, "machine") : null
      if (calledPkg) fromCall(calledPkg, first, node)
      else if (isAsyncListHook(node)) fromCall("async-list", first, node)
    }

    if (node.type === "VariableDeclarator" && node.id.typeAnnotation) {
      const pkg = ctx.typePkg(node.id.typeAnnotation, "Props")
      const obj = propsObject(node.init)
      if (pkg && obj) apply(pkg, obj)
    }

    if (isTsWrapper(node) && node.expression.type === "ObjectExpression") {
      const pkg = ctx.typePkg(node.typeAnnotation, "Props")
      if (pkg) apply(pkg, node.expression)
    }
  }
}

function applyRules(edit: Editor, state: PropsState, pkg: string, obj: Node) {
  if (state.handled.has(obj)) return
  state.handled.add(obj)

  const byName = new Map<string, Node>()
  for (const prop of obj.properties) {
    const name = keyName(prop)
    if (name) byName.set(name, prop)
  }

  for (const prop of obj.properties) {
    const name = keyName(prop)
    if (!name) continue

    const ctx = { edit, state, pkg, obj, byName, prop, name }
    const rule = PROP_RULES.find((rule) => rule.match(ctx))
    rule?.apply(ctx)
  }

  for (const rule of OBJECT_RULES) rule({ edit, state, pkg, obj, byName })
}

function isUseMachine(callee: Node): boolean {
  if (callee.type === "Identifier") return callee.name === "useMachine"
  return callee.type === "MemberExpression" && callee.property?.name === "useMachine"
}

/** The object literal a props argument resolves to, through functions, calls and casts */
function propsObject(node: Node, depth = 0): Node | null {
  if (!node || depth > 3) return null
  if (node.type === "ObjectExpression") return node
  if (isFunction(node)) return propsObject(returnedExpression(node), depth + 1)
  if (node.type === "CallExpression") return propsObject(node.arguments[0], depth + 1)
  if (isTsWrapper(node)) return propsObject(node.expression, depth + 1)
  return null
}
