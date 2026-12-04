import { readFileSync } from "fs"
import { join } from "path"
import { normalizeComponentName } from "./normalize"

// The page around a demo; its theme comes from the same file the site loads
const pageStyle = `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

*,
*::before,
*::after {
  border: 0;
  border-style: solid;
  border-color: var(--demo-border);
}

body {
  min-height: 100dvh;
  padding: 24px;
  background-color: var(--demo-bg-page);
  color: var(--demo-fg);
}

#root {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
`

function getBaseStyle() {
  const theme = readFileSync(
    join(process.cwd(), "styles", "demo-theme.css"),
    "utf-8",
  )
  return `${theme}\n${pageStyle}`
}

export async function getComponentStyle(component: string) {
  const cssName = normalizeComponentName(component)
  const filePath = join(
    process.cwd(),
    "styles",
    "machines",
    `${cssName}.module.css`,
  )
  const moduleStyle = readFileSync(filePath, "utf-8")
  return { baseStyle: getBaseStyle(), moduleStyle }
}

export async function getComponentCode(component: string) {
  const filePath = join(process.cwd(), "demos", `${component}.tsx`)
  return readFileSync(filePath, "utf-8")
    .replace(
      /import styles from ["']\.\.\/styles\/machines\/[\w-]+\.module\.css["']/,
      'import styles from "./styles.module.css"',
    )
    .replace("export function", "export default function")
}

const toCamelCase = (str: string) =>
  str.replace(/-([a-z])/g, (_, char) => char.toUpperCase())

const upperFirst = (str: string) => str.charAt(0).toUpperCase() + str.slice(1)

const toComponentName = (str: string) => upperFirst(toCamelCase(str))

export async function getComponentDemo(component: string, defaultProps: any) {
  const propString = Object.entries(defaultProps)
    .map(([key, value]) => `${key}={${JSON.stringify(value)}}`)
    .join(" ")
  const jsxName = toComponentName(component)
  const usage = `<${jsxName} ${propString} />`
  const { baseStyle: base, moduleStyle } = await getComponentStyle(component)

  return {
    jsxName,
    baseStyle: base,
    moduleStyle,
    code: await getComponentCode(component),
    usage,
  }
}
