import apiData from "../data/api.json" with { type: "json" }
import accessibilityData from "../data/accessibility.json" with { type: "json" }
import dataAttrData from "../data/data-attr.json" with { type: "json" }
import cssVarsData from "../data/css-vars.json" with { type: "json" }
import utilitiesData from "../data/utilities.json" with { type: "json" }
import type { AccessibilityDocKey, ApiDocKey, CssVarDocKey, DataAttrDocKey, UtilityDocKey } from "./keys"

export type { AccessibilityDocKey, ApiDocKey, CssVarDocKey, DataAttrDocKey, UtilityDocKey } from "./keys"

// Fails typecheck when keys.ts drifts from the JSON. Run `pnpm document-keys` to regenerate it.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type Assert<T extends true> = T
type _KeysInSync = [
  Assert<Same<keyof typeof apiData, ApiDocKey>>,
  Assert<Same<keyof typeof accessibilityData, AccessibilityDocKey>>,
  Assert<Same<keyof typeof dataAttrData, DataAttrDocKey>>,
  Assert<Same<keyof typeof cssVarsData, CssVarDocKey>>,
  Assert<Same<keyof typeof utilitiesData, UtilityDocKey>>,
]

/* -----------------------------------------------------------------------------
 * The data attribute documentation
 * -----------------------------------------------------------------------------*/

export interface DataAttrEntry {
  [part: string]: Record<string, string>
}

const dataAttrJson: Record<DataAttrDocKey, DataAttrEntry> = dataAttrData

export function getDataAttrDoc(key: DataAttrDocKey): DataAttrEntry {
  const data = dataAttrJson[key]
  if (!data) {
    throw new Error(`No data attribute data found for ${key}`)
  }
  return data
}

/* -----------------------------------------------------------------------------
 * The CSS variables documentation
 * -----------------------------------------------------------------------------*/

export interface CssVarEntry {
  [part: string]: Record<string, string>
}

const cssVarsJson: Record<CssVarDocKey, CssVarEntry> = cssVarsData

export function getCssVarDoc(key: CssVarDocKey): CssVarEntry {
  const data = cssVarsJson[key]
  if (!data) {
    throw new Error(`No CSS variable data found for ${key}`)
  }
  return data
}

/* -----------------------------------------------------------------------------
 * The keyboard accessibility doc
 * -----------------------------------------------------------------------------*/

interface KeyboardDoc {
  keys: string[]
  description: string
}

export interface AccessibilityDoc {
  keyboard: KeyboardDoc[]
}

const accessibilityJson: Record<AccessibilityDocKey, AccessibilityDoc> = accessibilityData

export function getAccessibilityDoc(key: AccessibilityDocKey): AccessibilityDoc {
  const data = accessibilityJson[key]
  if (!data) {
    throw new Error(`No accessibility data found for ${key}`)
  }
  return data
}

/* -----------------------------------------------------------------------------
 * The Api and Context documentation
 * -----------------------------------------------------------------------------*/

interface Prop {
  type: string
  description: string
  defaultValue?: string | undefined
}

export interface ApiDoc {
  api: {
    [key: string]: Prop
  }
  context: {
    [key: string]: Prop
  }
  /** Each part's props getter, keyed by part name, with the options it takes */
  parts: {
    [part: string]: { description?: string; options: { [key: string]: Prop } }
  }
}

const componentsJson: Record<ApiDocKey, ApiDoc> = apiData

export function getApiDoc(key: ApiDocKey): ApiDoc {
  const data = componentsJson[key]

  if (!data) {
    throw new Error(`No API data found for ${key}`)
  }

  return data
}

/* -----------------------------------------------------------------------------
 * The utility options documentation
 * -----------------------------------------------------------------------------*/

/** Each option type a utility page documents, keyed by type name */
export interface UtilityDoc {
  [typeName: string]: { [option: string]: Prop }
}

const utilitiesJson: Record<UtilityDocKey, UtilityDoc> = utilitiesData

export function getUtilityDoc(key: UtilityDocKey): UtilityDoc {
  const data = utilitiesJson[key]
  if (!data) {
    throw new Error(`No utility data found for ${key}`)
  }
  return data
}

export { accessibilityJson, componentsJson, cssVarsJson, dataAttrJson, utilitiesJson }

/** @deprecated Use `componentsJson` */
export const apiJson = componentsJson

export default componentsJson
