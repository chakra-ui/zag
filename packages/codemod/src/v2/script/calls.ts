import { keyName, type Node } from "../../lib/ast"
import type { VisitorPass } from "./pass"

const PARTS_NAME = /parts$/i

/** Call sites whose arguments changed */
export const migrateCallSites: VisitorPass = (ctx, edit) => (node) => {
  if (node.type !== "CallExpression") return

  const callee = node.callee
  const method = callee.type === "MemberExpression" && !callee.computed ? callee.property.name : null
  const firstArg = node.arguments[0]

  // `api.matches("closing")` → `"open.closing"`
  if (method === "matches" && ctx.pkgs.has("hover-card")) {
    for (const arg of node.arguments) {
      if (arg.type !== "StringLiteral" || arg.value !== "closing") continue
      const quote = edit.code[arg.start]
      edit.overwrite(arg.start, arg.end, `${quote}open.closing${quote}`)
    }
  }

  if (method === "getResizeTriggerProps" && ctx.pkgs.has("floating-panel")) {
    edit.renameKeysIn(firstArg, [{ from: "axis", to: "placement" }])
  }

  if (method === "getHandleProps" && ctx.pkgs.has("image-cropper")) {
    edit.renameKeysIn(firstArg, [{ from: "position", to: "placement" }])
  }

  if (callee.type === "Identifier" && callee.name === "trackDismissableElement") {
    const options = node.arguments[1]
    const hasLayerChange =
      options?.type === "ObjectExpression" && options.properties.some((p: Node) => keyName(p) === "onLayerChange")
    if (!hasLayerChange) {
      edit.note(
        node,
        "@zag-js/dom-query/dismissable: `trackDismissableElement` requires `onLayerChange`. Apply the emitted layer state.",
      )
    }
  }
}

/** Tour steps: `{ action: "prev" }` → `"previous"` */
export const migrateTourActions: VisitorPass = (ctx, edit) => (node) => {
  if (!ctx.pkgs.has("tour")) return
  if (node.type !== "ObjectProperty" || keyName(node) !== "action") return
  if (node.value?.type !== "StringLiteral" || node.value.value !== "prev") return

  const quote = edit.code[node.value.start]
  edit.overwrite(node.value.start, node.value.end, `${quote}previous${quote}`)
}

/** `parts.x.attrs` is a function in v2 */
export const reportAnatomyAttrs: VisitorPass = (_ctx, edit) => (node, parent) => {
  if (node.type !== "MemberExpression" || node.computed || node.property?.name !== "attrs") return

  const owner = node.object
  const ownerName = owner.type === "MemberExpression" ? (owner.object.name ?? owner.object.property?.name) : owner.name
  if (!PARTS_NAME.test(ownerName ?? "")) return

  const isCalled = parent?.type === "CallExpression" && parent.callee === node
  if (isCalled) return

  edit.note(
    node,
    "anatomy: `parts.x.attrs` is a function in v2. Call it with the machine id: `parts.x.attrs(scope.id)`.",
  )
}
