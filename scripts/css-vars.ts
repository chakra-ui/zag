import { basename, dirname, resolve } from "node:path"
import { readFileSync, writeFileSync } from "node:fs"
import { glob } from "fast-glob"
import { Project, Node, SyntaxKind, type SourceFile } from "ts-morph"

const dataAttrParts: Record<string, Record<string, unknown>> = JSON.parse(
  readFileSync(resolve("packages/docs/data/data-attr.json"), "utf8"),
)

interface CSSVariable {
  name: string
  description: string
  component: string
  part: string
  type: "dynamic" | "static" | "calculated"
  source: "connect" | "style" | "css" | "utility"
}

interface PartCSSVars {
  [variableName: string]: string
}

interface ComponentCSSVars {
  [partName: string]: PartCSSVars
}

interface AllCSSVars {
  [component: string]: ComponentCSSVars
}

// Common CSS variable descriptions
const cssVarDescriptions: Record<string, string> = {
  // Size and dimensions
  "--width": "The width of the element",
  "--height": "The height of the element",
  "--size": "The size (width and height) of the element",
  "--min-width": "The minimum width of the element",
  "--max-width": "The maximum width of the element",
  "--min-height": "The minimum height of the element",
  "--max-height": "The maximum height of the element",

  // Position and offset
  "--offset": "The offset position of the element",
  "--offset-x": "The horizontal offset position",
  "--offset-y": "The vertical offset position",
  "--viewport-offset-left": "The left offset from the viewport",
  "--viewport-offset-right": "The right offset from the viewport",
  "--viewport-offset-top": "The top offset from the viewport",
  "--viewport-offset-bottom": "The bottom offset from the viewport",
  "--transform": "The CSS transform value",
  "--translate-x": "The horizontal translation value",
  "--translate-y": "The vertical translation value",

  // Colors
  "--background": "The background color",
  "--color": "The color the part shows, as a CSS color string",
  "--border-color": "The border color",
  "--shadow": "The box shadow value",

  // Spacing
  "--padding": "The padding value",
  "--margin": "The margin value",
  "--gap": "The gap between elements",
  "--spacing": "The spacing value",

  // Animation and transition
  "--duration": "The animation or transition duration",
  "--delay": "The animation or transition delay",
  "--timing-function": "The timing function for animations",

  // Slider specific
  "--value": "The current value",
  "--angle": "The angle in degrees",
  "--marker-value": "The logical marker value (e.g. 0, 45, 90)",
  "--marker-display-value": "The rotation angle for display (mirrored in RTL)",
  "--thumb-offset": "The offset position of the thumb",
  "--thumb-width": "The width of the slider thumb",
  "--thumb-height": "The height of the slider thumb",
  "--thumb-transform": "The transform applied to the thumb",
  "--range-start": "The start position of the range",
  "--range-end": "The end position of the range",

  // Carousel specific
  "--slides-per-page": "The number of slides visible per page",
  "--slide-spacing": "The spacing between slides",
  "--slide-item-size": "The calculated size of each slide item",

  // Progress specific
  "--progress-percent": "The progress percentage value",
  "--progress-width": "The width of the progress bar",

  // Calendar specific
  "--month-offset": "The offset for month positioning",
  "--year-offset": "The offset for year positioning",

  // Splitter specific
  "--splitter-size": "The size of the splitter handle",
  "--panel-size": "The size of the panel",

  // Menu specific
  "--menu-width": "The width of the menu",
  "--item-height": "The height of menu items",

  // Tooltip specific
  "--arrow-size": "The size of the arrow",
  "--arrow-background": "Use this variable to style the arrow background",

  // Popper utility specific
  "--arrow-size-half": "Half the size of the arrow",
  "--arrow-offset": "The offset position of the arrow",
  "--transform-origin": "The transform origin for animations",
  "--reference-width": "The width of the reference element",
  "--reference-height": "The height of the reference element",
  "--available-width": "The available width in viewport",
  "--available-height": "The available height in viewport",
  "--x": "The x position for transform",
  "--y": "The y position for transform",

  // Dismissable utility specific
  "--layer-index": "The index of the dismissable in the layer stack",
  "--nested-layer-count": "The number of nested {{widget}}s",

  // Rating specific
  "--rating-value": "The rating value",
  "--star-size": "The size of rating stars",

  // Scroll area specific
  "--scroll-area-overflow-x-start": "The distance from the horizontal start edge in pixels",
  "--scroll-area-overflow-x-end": "The distance from the horizontal end edge in pixels",
  "--scroll-area-overflow-y-start": "The distance from the vertical start edge in pixels",
  "--scroll-area-overflow-y-end": "The distance from the vertical end edge in pixels",

  // Avatar specific
  "--avatar-size": "The size of the avatar",

  // Badge specific
  "--badge-size": "The size of the badge",

  // Generic positioning
  "--top": "The top position value",
  "--right": "The right position value",
  "--bottom": "The bottom position value",
  "--left": "The left position value",
  "--z-index": "The z-index value",

  // Border radius
  "--radius": "The border radius value",
  "--border-radius": "The border radius value",

  // Opacity
  "--opacity": "The opacity value",

  // Font
  "--font-size": "The font size",
  "--font-weight": "The font weight",
  "--line-height": "The line height",

  // Layout
  "--columns": "The number of columns",
  "--rows": "The number of rows",
  "--grid-gap": "The gap in grid layout",
}

/** Where a variable means something more specific in one component */
const componentDescriptions: Record<string, Record<string, string>> = {
  drawer: {
    "--drawer-swipe-progress": "Swipe toward closed, 0 to 1",
    "--drawer-progress": "0 closed, 1 at the largest snap point",
    "--drawer-dim": "Backdrop dimming: 1 at rest, 0 swiped closed",
    "--drawer-expand": "0 at the second-largest snap point, 1 at the largest",
    "--drawer-stack": "Drawers open on top of this one",
  },
  "navigation-menu": {
    "--viewport-width": "The width of the active content, plus the viewport's border",
    "--viewport-height": "The height of the active content, plus the viewport's border",
    "--trigger-width": "The width of the open item's trigger",
    "--trigger-height": "The height of the open item's trigger",
    "--trigger-x": "The trigger's x offset within the indicator's positioned parent",
    "--trigger-y": "The trigger's y offset within the indicator's positioned parent",
    "--reference-width": "The width of the open item's trigger",
    "--reference-height": "The height of the open item's trigger",
  },
  "number-flow": {
    "--spin-duration": "The digit spin duration, from `spinTiming`",
    "--spin-easing": "The digit spin easing, from `spinTiming`",
    "--stagger": "The delay added per digit, from `spinTiming.stagger`",
    "--transform-duration": "The width change duration, from `transformTiming`",
    "--transform-easing": "The width change easing, from `transformTiming`",
    "--place-index": "The digit's position, most significant first, used for the stagger",
  },
}

function generateDescription(varName: string, component: string, part: string): string {
  const override = componentDescriptions[component]?.[varName]
  if (override) return override

  // Check exact match first
  if (cssVarDescriptions[varName]) {
    return cssVarDescriptions[varName].replace("{{widget}}", component)
  }

  // Generate contextual descriptions based on component and variable name
  const cleanVarName = varName.replace(/^--/, "").replace(/-/g, " ")

  // Handle numbered/indexed variables
  if (varName.includes("-offset-")) {
    return `The offset position for ${cleanVarName.split("offset")[0].trim()}`
  }

  if (varName.includes("-thumb-offset-")) {
    const index = varName.split("-").pop()
    return `The offset position of thumb ${index}`
  }

  // Component-specific patterns
  if (component === "slider" && varName.includes("--slider-")) {
    const property = varName.replace("--slider-", "").replace(/-/g, " ")
    return `The ${property} of the slider`
  }

  if (component === "carousel" && varName.includes("--slide")) {
    const property = varName.replace("--slide-", "").replace(/-/g, " ")
    return `The ${property} for carousel slides`
  }

  if (component === "progress" && varName.includes("--progress")) {
    const property = varName.replace("--progress-", "").replace(/-/g, " ")
    return `The ${property} of the progress indicator`
  }

  // Handle common suffixes
  if (varName.endsWith("-width")) {
    return `The width of the ${part}`
  }
  if (varName.endsWith("-height")) {
    return `The height of the ${part}`
  }
  if (varName.endsWith("-size")) {
    return `The size of the ${part}`
  }
  if (varName.endsWith("-color")) {
    return `The color of the ${part}`
  }
  if (varName.endsWith("-background")) {
    return `The background color of the ${part}`
  }
  if (varName.endsWith("-offset")) {
    return `The offset position of the ${part}`
  }
  if (varName.endsWith("-transform")) {
    return `The transform applied to the ${part}`
  }

  // Default description
  return `The ${cleanVarName} value for the ${part}`
}

/** Variables popper sets on the element that spreads each `getPlacementStyles` key */
const popperPartVariables = {
  floating: [
    "--transform-origin",
    "--reference-width",
    "--reference-height",
    "--available-width",
    "--available-height",
    "--x",
    "--y",
  ],
  arrow: ["--arrow-size", "--arrow-size-half", "--arrow-offset"],
  arrowTip: ["--arrow-background"],
}

const layerVariables = ["--layer-index", "--nested-layer-count"]

/** Each `get*Props` getter on the object `connect` returns, with the node that holds its body */
function getPropGetters(sourceFile: SourceFile) {
  const getters: { part: string; node: Node }[] = []
  const body = sourceFile.getFunction("connect")?.getBody()
  if (!body || !Node.isBlock(body)) return getters

  body.getChildrenOfKind(SyntaxKind.ReturnStatement).forEach((returnStatement) => {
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
        if (!/^get\w+Props$/.test(name)) return

        const part = name.replace(/^get/, "").replace(/Props$/, "")
        const node = Node.isMethodDeclaration(property)
          ? (property.getBody() ?? property)
          : Node.isPropertyAssignment(property)
            ? property.getInitializerOrThrow()
            : property.getNameNode()
        getters.push({ part, node })
      })
    })
  })

  return getters
}

/** The node and the bodies of same-file functions it calls or references, so helpers' styles count too */
function collectWithHelpers(node: Node, sourceFile: SourceFile, seen = new Set<Node>()): Node[] {
  if (seen.has(node)) return []
  seen.add(node)
  const nodes = [node]

  const identifiers = Node.isIdentifier(node) ? [node] : node.getDescendantsOfKind(SyntaxKind.Identifier)
  for (const identifier of identifiers) {
    for (const definition of identifier.getDefinitionNodes()) {
      if (definition.getSourceFile() !== sourceFile) continue
      // a helper, or a value built by one, like `const motionVars = getMotionVars(...)`
      const target = Node.isVariableDeclaration(definition) ? definition.getInitializer() : definition
      if (!target || Node.isParameterDeclaration(target) || Node.isImportSpecifier(target)) continue
      nodes.push(...collectWithHelpers(target, sourceFile, seen))
    }
  }

  return nodes
}

function extractCSSVariablesFromConnect(filePath: string, project: Project): CSSVariable[] {
  const sourceFile = project.getSourceFile(filePath)
  if (!sourceFile) return []

  const variables: CSSVariable[] = []
  const component = basename(dirname(dirname(filePath)))

  const add = (name: string, part: string) => {
    if (variables.some((v) => v.name === name && v.part === part)) return
    variables.push({
      name,
      description: generateDescription(name, component, part),
      component,
      part,
      type: "dynamic",
      source: "connect",
    })
  }

  for (const { part, node } of getPropGetters(sourceFile)) {
    const nodes = collectWithHelpers(node, sourceFile)

    for (const scanned of nodes) {
      const assignments = scanned.getDescendantsOfKind(SyntaxKind.PropertyAssignment)
      if (Node.isPropertyAssignment(scanned)) assignments.unshift(scanned)
      for (const assignment of assignments) {
        const nameNode = assignment.getNameNode()
        if (Node.isStringLiteral(nameNode) && nameNode.getLiteralValue().startsWith("--")) {
          add(nameNode.getLiteralValue(), part)
        }
      }
    }

    const text = nodes.map((n) => n.getText()).join("\n")
    if (/\bpopperStyles\.floating\b/.test(text)) popperPartVariables.floating.forEach((name) => add(name, part))
    if (/\bpopperStyles\.arrow\b(?!Tip)/.test(text)) popperPartVariables.arrow.forEach((name) => add(name, part))
    if (/\bpopperStyles\.arrowTip\b/.test(text)) popperPartVariables.arrowTip.forEach((name) => add(name, part))
    if (/\bgetDismissableLayerStyle\(/.test(text)) layerVariables.forEach((name) => add(name, part))
  }

  return variables
}

// `getViewportSizeStyle` → "Viewport": the longest known part the enclosing function is named after
function getStylePart(node: Node, component: string): string {
  const fn = node.getFirstAncestor((n) => Node.isFunctionDeclaration(n))
  const name = fn && Node.isFunctionDeclaration(fn) ? (fn.getName() ?? "") : ""
  const parts = Object.keys(dataAttrParts[component] ?? {})
  const match = parts.filter((part) => name.startsWith(`get${part}`)).sort((a, b) => b.length - a.length)[0]
  return match ?? "root"
}

function extractCSSVariablesFromStyle(filePath: string, project: Project): CSSVariable[] {
  const sourceFile = project.getSourceFile(filePath)
  if (!sourceFile) return []

  const variables: CSSVariable[] = []
  const component = basename(dirname(dirname(filePath)))

  sourceFile.forEachDescendant((node) => {
    if (Node.isObjectLiteralExpression(node)) {
      node.getProperties().forEach((prop) => {
        if (Node.isPropertyAssignment(prop)) {
          let name = prop.getName()

          // Clean up the property name - remove surrounding quotes if they exist
          if (name?.startsWith('"') && name?.endsWith('"')) {
            name = name.slice(1, -1)
          }

          // Alternative approach: get from string literal value
          const nameNode = prop.getNameNode()
          if (Node.isStringLiteral(nameNode)) {
            name = nameNode.getLiteralValue()
          }

          if (name?.startsWith("--")) {
            const part = getStylePart(prop, component)
            variables.push({
              name: name,
              description: generateDescription(name, component, part.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()),
              component,
              part,
              type: "calculated",
              source: "style",
            })
          }
        }
      })
    }
  })

  return variables
}

function extractCSSVariablesFromUtility(filePath: string, project: Project): CSSVariable[] {
  const sourceFile = project.getSourceFile(filePath)
  if (!sourceFile) return []

  const variables: CSSVariable[] = []
  const utilityName = basename(dirname(dirname(filePath))) // e.g., "popper", "dismissable"

  sourceFile.forEachDescendant((node) => {
    // Look for regular object literals with CSS variables
    if (Node.isObjectLiteralExpression(node)) {
      node.getProperties().forEach((prop) => {
        if (Node.isPropertyAssignment(prop)) {
          let name = prop.getName()

          // Clean up the property name - remove surrounding quotes if they exist
          if (name?.startsWith('"') && name?.endsWith('"')) {
            name = name.slice(1, -1)
          }

          // Alternative approach: get from string literal value
          const nameNode = prop.getNameNode()
          if (Node.isStringLiteral(nameNode)) {
            name = nameNode.getLiteralValue()
          }

          if (name?.startsWith("--")) {
            variables.push({
              name: name,
              description: generateDescription(name, utilityName, "root"),
              component: utilityName,
              part: "root",
              type: "calculated",
              source: "utility",
            })
          }
        }
      })
    }

    // Look for toVar() calls that define CSS variables
    if (Node.isCallExpression(node)) {
      const expression = node.getExpression()
      if (Node.isIdentifier(expression) && expression.getText() === "toVar") {
        const args = node.getArguments()
        if (args.length > 0) {
          const firstArg = args[0]
          if (Node.isStringLiteral(firstArg)) {
            const varName = firstArg.getLiteralValue()
            if (varName.startsWith("--")) {
              variables.push({
                name: varName,
                description: generateDescription(varName, utilityName, "root"),
                component: utilityName,
                part: "root",
                type: "calculated",
                source: "utility",
              })
            }
          }
        }
      }
    }

    // Look for direct CSS variable usage in string literals (like "var(--variable-name)" or "--variable-name")
    if (Node.isStringLiteral(node)) {
      const value = node.getLiteralValue()
      // Match CSS variables in var() functions or direct usage
      const varMatches = value.match(/(?:var\()?(--.+?)(?:\)|$)/g)
      if (varMatches) {
        for (const match of varMatches) {
          const varName = match
            .replace(/^var\(/, "")
            .replace(/\)$/, "")
            .trim()
          if (varName.startsWith("--") && !variables.some((v) => v.name === varName)) {
            variables.push({
              name: varName,
              description: generateDescription(varName, utilityName, "root"),
              component: utilityName,
              part: "root",
              type: "calculated",
              source: "utility",
            })
          }
        }
      }
    }
  })

  return variables
}

function capitalizeFirstLetter(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function formatPartName(part: string): string {
  // Convert camelCase and kebab-case to PascalCase
  // First handle camelCase by inserting hyphens before uppercase letters
  const withHyphens = part.replace(/([a-z])([A-Z])/g, "$1-$2")

  return withHyphens
    .split(/[-_]/)
    .map((word) => capitalizeFirstLetter(word))
    .join("")
}

async function extractAllCSSVariables(): Promise<AllCSSVars> {
  const project = new Project({
    tsConfigFilePath: resolve("tsconfig.json"),
  })

  const tempVariables: CSSVariable[] = []

  // Extract from .connect.ts files
  // sorted: glob order follows the filesystem, and it decides the key order of the emitted JSON
  const connectFiles = (await glob("packages/machines/*/src/*.connect.ts")).sort()
  for (const file of connectFiles) {
    const filePath = resolve(file)
    const variables = extractCSSVariablesFromConnect(filePath, project)
    tempVariables.push(...variables)
  }

  // Extract from .style.ts files
  const styleFiles = (await glob("packages/machines/*/src/*.style.ts")).sort()
  for (const file of styleFiles) {
    const filePath = resolve(file)
    const variables = extractCSSVariablesFromStyle(filePath, project)
    tempVariables.push(...variables)
  }

  // Extract from utility packages
  const utilityFiles = (await glob("packages/utilities/*/src/*.ts")).sort()
  for (const file of utilityFiles) {
    const filePath = resolve(file)
    const variables = extractCSSVariablesFromUtility(filePath, project)
    tempVariables.push(...variables)
  }

  // Transform to match data-attr.json structure
  const allVariables: AllCSSVars = {}

  for (const variable of tempVariables) {
    const component = variable.component
    const partName = formatPartName(variable.part)

    // Skip utility components - they're not user-facing components
    if (variable.source === "utility") {
      continue
    }

    allVariables[component] ||= {}
    allVariables[component][partName] ||= {}

    allVariables[component][partName][variable.name] = variable.description
  }

  // Add toast group CSS variables (these are set in getGroupPlacementStyle function)
  allVariables["toast"] ||= {}
  allVariables["toast"]["Group"] ||= {}
  allVariables["toast"]["Group"]["--viewport-offset-left"] = cssVarDescriptions["--viewport-offset-left"]
  allVariables["toast"]["Group"]["--viewport-offset-right"] = cssVarDescriptions["--viewport-offset-right"]
  allVariables["toast"]["Group"]["--viewport-offset-top"] = cssVarDescriptions["--viewport-offset-top"]
  allVariables["toast"]["Group"]["--viewport-offset-bottom"] = cssVarDescriptions["--viewport-offset-bottom"]
  allVariables["toast"]["Group"]["--gap"] = cssVarDescriptions["--gap"]
  allVariables["toast"]["Group"]["--first-height"] = "The height of the first toast"

  // Add scroll-area viewport CSS variables (these are set directly on the element in the machine)
  allVariables["scroll-area"] ||= {}
  allVariables["scroll-area"]["Viewport"] ||= {}
  allVariables["scroll-area"]["Viewport"]["--scroll-area-overflow-x-start"] =
    cssVarDescriptions["--scroll-area-overflow-x-start"]
  allVariables["scroll-area"]["Viewport"]["--scroll-area-overflow-x-end"] =
    cssVarDescriptions["--scroll-area-overflow-x-end"]
  allVariables["scroll-area"]["Viewport"]["--scroll-area-overflow-y-start"] =
    cssVarDescriptions["--scroll-area-overflow-y-start"]
  allVariables["scroll-area"]["Viewport"]["--scroll-area-overflow-y-end"] =
    cssVarDescriptions["--scroll-area-overflow-y-end"]

  return allVariables
}

async function main() {
  console.log("Extracting CSS variables...")

  const allVariables = await extractAllCSSVariables()

  const outputPath = resolve("packages/docs/data/css-vars.json")
  writeFileSync(outputPath, JSON.stringify(allVariables, null, 2) + "\n")

  const totalComponents = Object.keys(allVariables).length
  const totalVariables = Object.values(allVariables).reduce(
    (total, component) =>
      total + Object.values(component).reduce((partTotal, partVars) => partTotal + Object.keys(partVars).length, 0),
    0,
  )

  console.log(`✅ Extracted ${totalVariables} CSS variables from ${totalComponents} components`)
  console.log(`📄 Output saved to: ${outputPath}`)
}

main().catch(console.error)
