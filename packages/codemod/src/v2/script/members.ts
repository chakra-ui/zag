import { isMemberExpression, type Node } from "../../lib/ast"
import type { Editor } from "../../lib/editor"
import { MEMBER_RULES, REMOVED_MEMBERS, type MemberRule } from "../data/members"
import type { ScriptContext } from "./context"
import type { VisitorPass } from "./pass"

const RULES_BY_NAME = new Map<string, MemberRule[]>()
for (const rule of MEMBER_RULES) {
  RULES_BY_NAME.set(rule.from, [...(RULES_BY_NAME.get(rule.from) ?? []), rule])
}

/** Renames api members (`api.getPrevTriggerProps` → `api.getPreviousTriggerProps`) and reports removed ones */
export const migrateMembers: VisitorPass = (ctx, edit) => (node, parent) => {
  if (!isMemberExpression(node) || node.computed) return

  const name: string | undefined = node.property?.name
  if (!name) return

  const receiver = ctx.resolveReceiver(node.object)
  reportRemovedMember(ctx, edit, node, name, receiver)

  const rule = findMemberRule(ctx, edit, node, name, receiver)
  if (!rule) return

  // v1 `sorting` is a boolean; reading a property off it means it's already the v2 sort descriptor
  const readsProperty = isMemberExpression(parent) && parent.object === node
  if (rule.from === "sorting" && readsProperty) return

  edit.overwrite(node.property.start, node.property.end, rule.to)

  const call = parent?.type === "CallExpression" && parent.callee === node ? parent : null
  if (call) rewriteCallArgs(edit, rule, call)
}

function reportRemovedMember(ctx: ScriptContext, edit: Editor, node: Node, name: string, receiver: Set<string> | null) {
  for (const removed of REMOVED_MEMBERS) {
    if (removed.name !== name) continue

    const isResolved = !!receiver && removed.pkgs.some((pkg) => receiver.has(pkg))
    const isGuessed = !receiver && removed.pkgs.some((pkg) => ctx.pkgs.has(pkg)) && ctx.isApiLike(node.object)
    if (isResolved || isGuessed) edit.note(node, removed.message)
  }
}

/**
 * The rule to apply to `receiver.name`. Generic names (`loading`, `getItemProps`) are renamed only when the
 * receiver is known to be that machine's api; otherwise they're reported.
 */
function findMemberRule(
  ctx: ScriptContext,
  edit: Editor,
  node: Node,
  name: string,
  receiver: Set<string> | null,
): MemberRule | undefined {
  const rules = RULES_BY_NAME.get(name)
  if (!rules) return undefined

  if (receiver) {
    const rule = rules.find((rule) => rule.pkgs.some((pkg) => receiver.has(pkg)))
    if (rule?.generic && receiver.size > 1) {
      edit.note(node, maybeRenamedMessage(rule))
      return undefined
    }
    return rule
  }

  const candidate = rules.find((rule) => rule.unique || rule.pkgs.some((pkg) => ctx.pkgs.has(pkg)))
  if (!candidate) return undefined
  if (!candidate.generic) return candidate

  const onlyMachine = ctx.onlyMachine
  if (onlyMachine && candidate.pkgs.includes(onlyMachine) && ctx.isApiLike(node.object)) return candidate

  // tour step actions: `actions.prev()`
  const isTourAction =
    candidate.from === "prev" &&
    ctx.pkgs.has("tour") &&
    node.object.type === "Identifier" &&
    node.object.name === "actions"
  if (isTourAction) return candidate

  if (candidate.pkgs.some((pkg) => ctx.pkgs.has(pkg))) edit.note(node, maybeRenamedMessage(candidate))
  return undefined
}

export function maybeRenamedMessage(rule: MemberRule): string {
  return `\`${rule.from}\` may be the ${rule.pkgs.join("/")} api member renamed to \`${rule.to}\` in v2.`
}

function rewriteCallArgs(edit: Editor, rule: MemberRule, call: Node) {
  if (rule.special === "clear-highlight" && call.arguments.length === 0) {
    edit.insert(call.end - 1, "null")
  }

  if (rule.special === "indicator-expanded" || rule.special === "indicator-selected") {
    const type = rule.special === "indicator-expanded" ? "expanded" : "selected"
    const arg = call.arguments[0]

    if (!arg) {
      edit.insert(call.end - 1, `{ type: "${type}" }`)
    } else if (arg.type === "ObjectExpression") {
      const last = arg.properties[arg.properties.length - 1]
      if (last) edit.insert(last.end, `, type: "${type}"`)
      else edit.overwrite(arg.start, arg.end, `{ type: "${type}" }`)
    } else {
      edit.overwrite(arg.start, arg.end, `{ ...${edit.src(arg)}, type: "${type}" }`)
    }
  }
}
