import {
  componentsJson,
  type ApiDocKey,
  cssVarsJson,
  dataAttrJson,
} from "@zag-js/docs"
import { GroupedDocTable } from "components/ui/doc-table"
import { Fragment } from "react"
import { PropRows } from "./prop-rows"
import * as styles from "./parts-table.css"

type Attrs = Record<string, string>

const fullType = (type: string) => type.replace(/ \| undefined$/, "")

function shortType(type: string) {
  if (type.includes("=>")) return "function"
  if (type.length <= 32) return type
  return `${type.slice(0, 30)}…`
}

/** Each part with its props getter, the options it takes, its data attributes and CSS variables */
export function PartsTable(props: { name: ApiDocKey }) {
  const { name } = props
  const getters = componentsJson[name]?.parts ?? {}
  const dataAttrs: Record<string, Attrs> =
    (dataAttrJson as Record<string, Record<string, Attrs>>)[name] ?? {}
  const cssVars: Record<string, Attrs> =
    (cssVarsJson as Record<string, Record<string, Attrs>>)[name] ?? {}

  // anatomy order first, then getters the attribute data doesn't know about
  const order = [
    ...Object.keys(dataAttrs),
    ...Object.keys(getters),
    ...Object.keys(cssVars),
  ]
  const parts = [...new Set(order)]

  // the part's own `data-<scope>-<part>` attribute
  const markerOf = (attrs: Attrs = {}) =>
    Object.keys(attrs).find((key) => attrs[key] === "<uid>")

  return (
    <div className={styles.root}>
      {parts.map((part) => {
        const getter = getters[part]
        const options = Object.entries(getter?.options ?? {})
        const attrs = dataAttrs[part] ?? {}
        const marker = markerOf(attrs)
        const own = Object.fromEntries(
          Object.entries(attrs).map(([key, value]) => [
            key,
            key === marker
              ? "Identifies the part. Its value is the machine's id."
              : value,
          ]),
        )
        const vars = cssVars[part] ?? {}

        const tables: Record<string, Attrs> = {}
        if (Object.keys(own).length) tables["Data attributes"] = own
        if (Object.keys(vars).length) tables["CSS variables"] = vars

        if (
          !getter?.description &&
          !options.length &&
          !Object.keys(tables).length
        ) {
          return null
        }

        const args = options.length
          ? `{ ${options.map(([key]) => key).join(", ")} }`
          : ""

        return (
          <Fragment key={part}>
            <h4 className={styles.title} id={`part-${part.toLowerCase()}`}>
              {part}
            </h4>
            {getter && (
              <p className={styles.meta}>
                <code>{`api.get${part}Props(${args})`}</code>
              </p>
            )}
            {getter?.description && (
              <p className={styles.description}>{getter.description}</p>
            )}
            {options.length > 0 && (
              <PropRows
                label="Option"
                showDefault
                rows={options.map(([key, item]) => {
                  const type = fullType(item.type)
                  return {
                    name: key,
                    type,
                    shortType: shortType(type),
                    description: item.description,
                    defaultValue: item.defaultValue ?? undefined,
                  }
                })}
              />
            )}
            {Object.keys(tables).length > 0 && (
              <GroupedDocTable data={tables} />
            )}
          </Fragment>
        )
      })}
    </div>
  )
}
