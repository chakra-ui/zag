import { createNormalizer } from "@zag-js/types"
import type { JSX, DOMAttributes, CSSProperties } from "preact"

type WithoutRef<T> = Omit<T, "ref">

type ElementsWithoutRef = {
  [K in keyof JSX.IntrinsicElements]: WithoutRef<JSX.IntrinsicElements[K]>
}

export type PropTypes = ElementsWithoutRef & {
  element: WithoutRef<DOMAttributes<HTMLElement>>
  style: CSSProperties
}

const eventMap: Record<string, string> = {
  onFocus: "onfocusin",
  onBlur: "onfocusout",
  onDoubleClick: "onDblClick",
  onChange: "onInput",
}

function toPreactProp(prop: string) {
  return prop in eventMap ? eventMap[prop] : prop
}

type Dict = Record<string, any>

export const normalizeProps = createNormalizer<PropTypes>((props: Dict) => {
  const normalized: Dict = {}
  for (const key in props) {
    normalized[toPreactProp(key)] = props[key]
  }
  // Preact drops the attribute for `false`, which leaves spellcheck on
  if (normalized.spellCheck === false) normalized.spellCheck = "false"
  return normalized
})
