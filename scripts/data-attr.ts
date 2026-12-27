import { ModuleResolutionKind, Node, Project, SyntaxKind, type StringLiteral } from "ts-morph"
import * as fg from "fast-glob"
import { basename, dirname, join } from "path"
import { readdirSync, readFileSync, writeFileSync } from "fs"

const docsMap = {
  "data-state": "The state of the {{widget}}",
  "data-orientation": "The orientation of the {{widget}}",
  "data-active": "Present when active or pressed",
  "data-focus": "Present when focused",
  "data-focus-visible": "Present when focused with keyboard",
  "data-hover": "Present when hovered",
  "data-disabled": "Present when disabled",
  "data-readonly": "Present when read-only",
  "data-unsupported": "Present when the browser doesn't support the feature",
  "data-capslock": "Present when Caps Lock is on",
  "data-required": "Present when required",
  "data-placement": "The placement of the {{widget}}",
  "data-side": "The side of the trigger that the {{widget}} is positioned on",
  "data-invalid": "Present when invalid",
  "data-valid": "Present when validation has run and passed",
  "data-touched": "Present after the control has lost focus",
  "data-dirty": "Present when the value differs from the initial one",
  "data-filled": "Present when the control has a value",
  "data-current": "Present when current",
  "data-has-open-menu": "Present when a menu in the menubar is open",
  "data-copied": "Present when copied state is true",
  "data-channel": "The color channel of the {{widget}}",
  "data-highlighted": "Present when highlighted",
  "data-today": "Present when the date represents today",
  "data-unavailable": "Present when the date is unavailable based on the min and max date",
  "data-range-start": "Present when is the start of a range",
  "data-range-end": "Present when is the end of a range",
  "data-in-range": "Present when is within the range",
  "data-outside-range": "Present when is outside the range",
  "data-weekend": "Present when is a weekend day",
  "data-view": "The view of the {{widget}}",
  "data-placeholder-shown": "Present when placeholder is shown",
  "data-dragging": "Present when in the dragging state",
  "data-swiping": "Present during a swipe or drag",
  "data-nested-drawer-open": "Present while a nested drawer is open above",
  "data-nested-drawer-present": "Present while a nested drawer is above, and until it's back to its own height",
  "data-nested-drawer-swiping": "Present while a nested drawer above is swiped",
  "data-swipe-direction": "The physical swipe direction: up, down, left or right",
  "data-axis": "The axis to resize",
  "data-index": "The index of the item",
  "data-complete": "Present when the {{widget}} value is complete",
  "data-depth": "The depth of the item",
  "data-expanded": "Present when expanded",
  "data-valuetext": "The human-readable value",
  "data-inview": "Present when in viewport",
  "data-type": "The type of the item",
  "data-selected": "Present when selected",
  "data-mounted": "Present when mounted",
  "data-pressed": "Present when pressed",
  "data-multiple": "Present when several items can be pressed at once",
  "data-paused": "Present when paused",
  "data-checked": "Present when checked",
  "data-overlap": "Present when overlapping",
  "data-path": "The path of the item",
  "data-value": "The value of the item",
  "data-incomplete": "Present when incomplete",
  "data-skipped": "Present when the flow moved past it without completing it",
  "data-optional": "Present when optional",
  "data-locked": "Present when completed and it cannot be returned to",
  "data-in-hover-range": "Present when in hovered range",
  "data-loading": "Present when loading",
  "data-activedescendant": "The id the active descendant of the {{widget}}",
  "data-scrolling": "Present when scrolling",
  "data-at-top": "Present when scrolled to the top edge",
  "data-at-bottom": "Present when scrolled to the bottom edge",
  "data-at-left": "Present when scrolled to the left edge",
  "data-at-right": "Present when scrolled to the right edge",
  "data-behind": "Present when not topmost",
  "data-minimized": "Present when minimized",
  "data-maximized": "Present when maximized",
  "data-staged": "Present when not in default stage",
  "data-topmost": "Present when topmost",
  "data-stage": "The stage of the {{widget}}",
  "data-inline": "Present when the content is inline",
  "data-empty": "Present when the content is empty",
  "data-overflow-x": "Present when the content overflows the x-axis",
  "data-overflow-y": "Present when the content overflows the y-axis",
  "data-indicator-pending": "Present while the indicator isn't in place yet (server render or not measured)",
  "data-nested": "Present when this layer is open inside another layer of the same type, like a dialog in a dialog",
  "data-has-nested": "Present when a layer of the same type is open inside this one",
  "data-has-collapsed-size": "Present when the {{widget}} has collapsed width or height",
  "data-activation-direction": "Where the active trigger sits relative to the previous one",
  "data-align": "The alignment of the {{widget}}",
  "data-instant": "Present when transitions should be skipped, like on a fresh open",
  "data-snap-point": "The current snap point",
  "data-trigger-proxy": "Present on the hidden element that moves focus into the open content",
}

/** Where an attribute means something more specific in one widget. Key by `Part:data-x` for one part. */
const widgetDocsMap: Record<string, Record<string, string>> = {
  drawer: {
    "data-expanded": "Present at the largest snap point",
  },
  "image-cropper": {
    "data-ready": "Present when the image has loaded",
    "data-error": "Present when the image failed to load",
    "data-flip-horizontal": "Present when flipped horizontally",
    "data-flip-vertical": "Present when flipped vertically",
  },
  listbox: {
    "data-focus-visible": "Present when highlighted while the list has keyboard focus",
  },
  marquee: {
    "data-side": "The side the content moves toward",
    "Edge:data-side": "The side of the viewport the edge sits on",
    "data-clone": "Present on copies of the content",
  },
  tooltip: {
    "data-tooltip-disabled": "Present when the tooltip is disabled",
  },
  "tree-view": {
    "data-branch": "Present when the node is a branch",
    "data-renaming": "Present while the node is being renamed",
    "data-indeterminate": "Present when some of the branch's children are checked",
  },
  "number-flow": {
    "data-trend": '"up" | "down" | "none", the direction of the last change',
    "data-reduced-motion": "Present when the user prefers reduced motion",
    "data-key": "The segment key",
    "data-entering": "Present while it is being added",
    "data-exiting": "Present while it is being removed",
    "data-type": "The `Intl` part type, like `currency`",
    "data-place": "The decimal place: `0` is the ones digit",
    "data-digit": "The digit the cell shows",
  },
}

const skipAttrs: string[] = []

// Mapping of widgets to their layer types (only for widgets that use dismissable)
const widgetLayerTypes: Record<string, string> = {
  dialog: "dialog",
  popover: "popover",
  menu: "menu",
  select: "listbox",
  combobox: "listbox",
  "date-picker": "popover",
  "color-picker": "popover",
  "hover-card": "popover",

  toast: "dialog",
  tour: "popover",
}

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

function hasDismissableDependency(widget: string): boolean {
  try {
    const srcDir = join(process.cwd(), "packages", "machines", widget, "src")
    return readdirSync(srcDir).some((file) =>
      readFileSync(join(srcDir, file), "utf-8").includes('"@zag-js/dom-query/dismissable"'),
    )
  } catch {
    return false
  }
}

function titleCase(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function dashCase(text: string) {
  return text.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`).replace(/^-+/, "")
}

// replace `rootProps` -> `root`
// replace `getRootProps` -> `root`
function formatName(name: string) {
  return titleCase(name.replace(/^(get)?(.+?)Props$/, "$2"))
}

function getTenaryValues(literal: StringLiteral) {
  const tenaryValues: string[] = []

  literal
    .getParentIfKind(SyntaxKind.PropertyAssignment)
    ?.getChildrenOfKind(SyntaxKind.ConditionalExpression)
    ?.forEach((conditional) => {
      // only the branches: a literal in the condition, like `type === "expanded"`, isn't a value
      for (const branch of [conditional.getWhenTrue(), conditional.getWhenFalse()]) {
        const literals = Node.isStringLiteral(branch) ? [branch] : branch.getDescendantsOfKind(SyntaxKind.StringLiteral)
        literals.forEach((literal) => tenaryValues.push(literal.getLiteralValue()))
      }
    })

  return tenaryValues
}

// a non-ternary `data-state` carries its values in the declared type, not inline
function getTypeValues(literal: StringLiteral) {
  const initializer = literal.getParentIfKind(SyntaxKind.PropertyAssignment)?.getInitializer()
  if (!initializer) return []

  const type = initializer.getType()
  const members = type.isUnion() ? type.getUnionTypes() : [type]

  const values: string[] = []
  for (const member of members) {
    // undefined is an absent attribute, not a state
    if (member.isUndefined() || member.isNull()) continue
    if (!member.isStringLiteral()) return []
    values.push(member.getLiteralValue() as string)
  }

  return values
}

/* -----------------------------------------------------------------------------
 * Reference resolution
 *
 * Prop getters frequently delegate their data attrs to a helper — `...getDataAttrs(state)`,
 * `...dataAttrs`, or a bare `getItemProps` reference — instead of writing them inline. The
 * helper can live anywhere in the file: nested inside `connect`, or a sibling top-level
 * function. Rather than pattern-matching those shapes by name, we follow the real binding
 * with ts-morph's symbol/declaration APIs, the same way a "Go to Definition" would.
 * -----------------------------------------------------------------------------*/

/** Follows an identifier/call/function expression to the node whose contents should be scanned. */
function resolveReferenceTarget(node: Node): Node {
  if (Node.isArrowFunction(node) || Node.isFunctionExpression(node)) {
    return node.getBody() ?? node
  }

  if (Node.isCallExpression(node)) {
    const callee = node.getExpression()
    return Node.isIdentifier(callee) ? resolveReferenceTarget(callee) : node
  }

  if (Node.isIdentifier(node)) {
    // `getDefinitionNodes()` is what powers "Go to Definition": unlike `getSymbol()`, it
    // resolves a shorthand property's name (`{ getItemProps }`) to the function it references
    // instead of the shorthand assignment itself.
    const definitions = node.getDefinitionNodes()

    for (const definition of definitions) {
      if (Node.isFunctionDeclaration(definition) || Node.isMethodDeclaration(definition)) {
        return definition.getBody() ?? definition
      }
      if (Node.isVariableDeclaration(definition)) {
        const initializer = definition.getInitializer()
        if (initializer) return resolveReferenceTarget(initializer)
      }
    }

    // Unresolvable (e.g. imported from another package, like `getDismissableLayerAttrs`).
    // Those are handled separately via `widgetLayerTypes`, so resolving to nothing is correct.
    return node
  }

  return node
}

/* -----------------------------------------------------------------------------
 * Data attr extraction
 * -----------------------------------------------------------------------------*/

interface ExtractOptions {
  widget: string
  part: string
  visit(attr: { name: string; desc: string }): void
  /** Scoped per top-level part, so the same helper is re-scanned for every part that uses it. */
  seen: Set<Node>
}

/**
 * Scans `node`'s whole subtree for `data-*` attrs, however deeply they're nested (a helper
 * wrapped in `normalize.element(...)`, itself wrapped in another helper, etc.), and follows
 * every spread to its real declaration so delegated attrs aren't missed.
 */
function extractDataAttrs(node: Node, opts: ExtractOptions) {
  if (opts.seen.has(node)) return
  opts.seen.add(node)

  const { widget, part, visit } = opts

  node.getDescendantsOfKind(SyntaxKind.StringLiteral).forEach((literal) => {
    const name = literal.getLiteralValue()
    if (!name.startsWith("data-") || skipAttrs.includes(name)) return
    // an attribute key, not a selector or `hasAttribute("data-x")` read inside a handler
    const assignment = literal.getParentIfKind(SyntaxKind.PropertyAssignment)
    if (!assignment || assignment.getNameNode() !== literal) return

    const rep = part === "Root" ? widget : part.startsWith("Item") ? "item" : dashCase(part).replace(/-/g, " ")
    let desc =
      widgetDocsMap[widget]?.[`${part}:${name}`] ??
      widgetDocsMap[widget]?.[name] ??
      docsMap[name as keyof typeof docsMap]?.replace("{{widget}}", rep.toLowerCase()) ??
      ""

    if (name === "data-state") {
      const values = getTenaryValues(literal)
      if (!values.length) values.push(...getTypeValues(literal))
      desc = `${values.map((x) => JSON.stringify(x)).join(" | ")}`
    }

    if (name === "data-type") {
      const initializer = literal.getParentIfKind(SyntaxKind.PropertyAssignment)?.getInitializer()
      if (initializer && Node.isStringLiteral(initializer)) desc = JSON.stringify(initializer.getLiteralValue())
    }

    visit({ name, desc })
  })

  node.getDescendantsOfKind(SyntaxKind.SpreadAssignment).forEach((spread) => {
    const target = resolveReferenceTarget(spread.getExpression())
    if (target !== spread.getExpression()) extractDataAttrs(target, opts)
  })
}

/* -----------------------------------------------------------------------------
 * Main function
 * -----------------------------------------------------------------------------*/

type DataAttrMap = Record<string, string>

async function main() {
  const project = new Project({
    compilerOptions: {
      moduleResolution: ModuleResolutionKind.Bundler,
    },
  })

  // sorted: glob order follows the filesystem, and it decides the key order of the emitted JSON
  const files = fg.globSync("packages/machines/*/src/*.connect.ts").sort()

  const json: Record<string, any> = {}

  files.forEach((file) => {
    const widget = basename(dirname(dirname(file)))
    const sourceFile = project.addSourceFileAtPath(file)

    const hasDismissable = hasDismissableDependency(widget)
    const layerType = widgetLayerTypes[widget]

    const result: Record<string, DataAttrMap> = {}

    const connectFn = sourceFile.getFunction("connect")
    const connectBody = connectFn?.getBody()
    if (!connectBody || !Node.isBlock(connectBody)) return

    connectBody.getChildrenOfKind(SyntaxKind.ReturnStatement).forEach((returnStatement) => {
      returnStatement.getChildrenOfKind(SyntaxKind.ObjectLiteralExpression).forEach((obj) => {
        obj.getProperties().forEach((property) => {
          if (
            !Node.isMethodDeclaration(property) &&
            !Node.isPropertyAssignment(property) &&
            !Node.isShorthandPropertyAssignment(property)
          ) {
            return
          }

          const name = property.getName()
          if (!name.endsWith("Props")) return

          const part = formatName(name)
          const attrs: DataAttrMap = {}

          // Whatever `name: ...` ultimately points to — its own body, or (via a bare
          // reference/spread) a helper declared elsewhere in the file — gets scanned.
          const target = Node.isMethodDeclaration(property)
            ? (property.getBody() ?? property)
            : Node.isShorthandPropertyAssignment(property)
              ? resolveReferenceTarget(property.getNameNode())
              : resolveReferenceTarget(property.getInitializerOrThrow())

          extractDataAttrs(target, {
            widget,
            part,
            visit: ({ name, desc }) => {
              const prev = attrs[name]
              const isLiteral = (value?: string) => !!value?.startsWith('"')
              attrs[name] =
                isLiteral(prev) && isLiteral(desc) && !prev!.split(" | ").includes(desc) ? `${prev} | ${desc}` : desc
            },
            seen: new Set(),
          })

          if (Object.keys(attrs).length === 0) return

          // the part the getter spreads, when unambiguous
          const anatomyParts = new Set(Array.from(property.getText().matchAll(/\bparts\.(\w+)\.attrs\(/g), (m) => m[1]))
          const anatomyPart = anatomyParts.size === 1 ? [...anatomyParts][0] : undefined
          const partAttr = `data-${widget}-${dashCase(anatomyPart ?? part)}`
          result[part] = { [partAttr]: "<uid>", ...attrs }

          // Add layer attributes for content part if widget uses dismissable
          if (hasDismissable && part === "Content" && layerType) {
            result[part]["data-nested"] = layerType
            result[part]["data-has-nested"] = layerType
          }
        })
      })
    })

    json[widget] = result
  })

  const outPath = join(process.cwd(), "packages", "docs", "data", "data-attr.json")
  writeFileSync(outPath, JSON.stringify(json, null, 2) + "\n")
}

main()
