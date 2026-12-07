import type { ValidateArgs } from "./tags-input.types"

/** The value without its trailing delimiter, or `undefined` if it doesn't end with one */
export function trimTrailingDelimiter(value: string, delimiter: string | RegExp | undefined) {
  if (!delimiter) return
  if (typeof delimiter === "string") {
    return value.endsWith(delimiter) ? value.slice(0, -delimiter.length) : undefined
  }
  const regex = new RegExp(`(?:${delimiter.source})$`, delimiter.flags.replace(/[gy]/g, ""))
  const match = regex.exec(value)
  if (!match?.[0]) return
  return value.slice(0, match.index)
}

interface TagCheckOptions {
  allowDuplicates: boolean | undefined
  validate: ((details: ValidateArgs) => boolean) | undefined
}

/** Why a tag can't be added, or `null` when it can */
export function getTagRejection(tag: string, value: string[], options: TagCheckOptions) {
  if (options.validate && !options.validate({ inputValue: tag, value: Array.from(value) })) return "invalid-tag"
  if (!options.allowDuplicates && value.includes(tag)) return "duplicate"
  return null
}

interface PastedTagsOptions {
  value: string[]
  max: number
  allowOverflow: boolean | undefined
  allowDuplicates: boolean | undefined
  validate: ((details: ValidateArgs) => boolean) | undefined
}

/** Runs each pasted tag, in order, through the checks a typed tag goes through */
export function getPastedTags(tags: string[], options: PastedTagsOptions) {
  const { max, allowOverflow, allowDuplicates, validate } = options
  const value = Array.from(options.value)
  const added: string[] = []
  const invalid: string[] = []
  const duplicates: string[] = []

  for (const tag of tags) {
    if (!tag) continue
    if (!allowOverflow && value.length >= max) break

    const rejection = getTagRejection(tag, value, { allowDuplicates, validate })
    if (rejection === "invalid-tag") {
      invalid.push(tag)
      continue
    }
    if (rejection === "duplicate") {
      duplicates.push(tag)
      continue
    }

    value.push(tag)
    added.push(tag)
  }

  return { value, added, invalid, duplicates }
}
