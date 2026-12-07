import { describe, expect, test } from "vitest"
import { getPastedTags, getTagRejection, trimTrailingDelimiter } from "../src/tags-input.utils"

describe("@zag-js/tags-input utils", () => {
  test("string delimiter", () => {
    expect(trimTrailingDelimiter("react,", ",")).toBe("react")
    expect(trimTrailingDelimiter("re,act", ",")).toBeUndefined()
    expect(trimTrailingDelimiter("react", undefined)).toBeUndefined()
  })

  test("regex delimiter", () => {
    expect(trimTrailingDelimiter("react, ", /[,\s]+/)).toBe("react")
    expect(trimTrailingDelimiter("react", /[,\s]+/)).toBeUndefined()
  })

  test("regex delimiter with alternation only matches at the end", () => {
    expect(trimTrailingDelimiter("react;", /,|;/)).toBe("react")
    expect(trimTrailingDelimiter("re,act", /,|;/)).toBeUndefined()
  })

  test("regex delimiter keeps its flags", () => {
    expect(trimTrailingDelimiter("react、", /\u{3001}/u)).toBe("react")
    expect(trimTrailingDelimiter("react.", /\p{P}/u)).toBe("react")
    expect(trimTrailingDelimiter("react AND", / and/i)).toBe("react")
    expect(trimTrailingDelimiter("react,", /,/gy)).toBe("react")
  })

  test("regex delimiter that matches an empty string", () => {
    expect(trimTrailingDelimiter("react", /,*/)).toBeUndefined()
  })

  test("tag rejection: accepted", () => {
    expect(getTagRejection("vue", ["react"], { allowDuplicates: false, validate: undefined })).toBeNull()
  })

  test("tag rejection: duplicate", () => {
    expect(getTagRejection("react", ["react"], { allowDuplicates: false, validate: undefined })).toBe("duplicate")
  })

  test("tag rejection: duplicate allowed", () => {
    expect(getTagRejection("react", ["react"], { allowDuplicates: true, validate: undefined })).toBeNull()
  })

  test("tag rejection: validate wins over duplicate", () => {
    const validate = () => false
    expect(getTagRejection("react", ["react"], { allowDuplicates: false, validate })).toBe("invalid-tag")
  })

  test("pasted tags report duplicates and invalid tags", () => {
    const result = getPastedTags(["vue", "react", "x", "svelte"], {
      value: ["react"],
      max: Infinity,
      allowOverflow: false,
      allowDuplicates: false,
      validate: ({ inputValue }) => inputValue.length > 1,
    })
    expect(result.value).toEqual(["react", "vue", "svelte"])
    expect(result.added).toEqual(["vue", "svelte"])
    expect(result.invalid).toEqual(["x"])
    expect(result.duplicates).toEqual(["react"])
  })
})
