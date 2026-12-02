import { describe, expect, test } from "vitest"
import { getEventFiles, getRemainingFileSlots } from "../src/file-upload.utils"

const file = (name: string, size = 10, type = "text/plain") => ({ name, size, type }) as File

const ctx = (props: Record<string, any> = {}) =>
  ({
    prop: (key: string) => ({ minFileSize: 0, maxFileSize: Infinity, maxFiles: Infinity, ...props })[key],
    computed: (key: string) =>
      key === "acceptAttr" ? (("acceptAttr" in props ? props.acceptAttr : undefined) as any) : (props[key] ?? true),
  }) as any

const names = (files: File[]) => files.map((f) => f.name)

describe("dropping more files than the remaining slots", () => {
  test("accepts the files that fit and rejects only the overflow", () => {
    const { acceptedFiles, rejectedFiles } = getEventFiles(ctx({ maxFiles: 2 }), [
      file("a.png"),
      file("b.png"),
      file("c.png"),
    ])

    expect(names(acceptedFiles)).toEqual(["a.png", "b.png"])
    expect(names(rejectedFiles.map((r) => r.file))).toEqual(["c.png"])
    expect(rejectedFiles[0].errors).toEqual(["TOO_MANY_FILES"])
  })

  test("keeps the first file on a single-file field", () => {
    const { acceptedFiles, rejectedFiles } = getEventFiles(ctx({ maxFiles: 1, multiple: false }), [
      file("a.png"),
      file("b.png"),
      file("c.png"),
    ])

    expect(names(acceptedFiles)).toEqual(["a.png"])
    expect(names(rejectedFiles.map((r) => r.file))).toEqual(["b.png", "c.png"])
    expect(rejectedFiles.every((r) => r.errors.includes("TOO_MANY_FILES"))).toBe(true)
  })

  test("counts the files already accepted towards the limit", () => {
    const { acceptedFiles, rejectedFiles } = getEventFiles(
      ctx({ maxFiles: 3 }),
      [file("b.png"), file("c.png"), file("d.png")],
      [file("a.png")],
    )

    expect(names(acceptedFiles)).toEqual(["b.png", "c.png"])
    expect(names(rejectedFiles.map((r) => r.file))).toEqual(["d.png"])
    expect(rejectedFiles[0].errors).toEqual(["TOO_MANY_FILES"])
  })

  test("drops invalid files from the count before filling the slots", () => {
    const { acceptedFiles, rejectedFiles } = getEventFiles(ctx({ maxFiles: 2, maxFileSize: 50 }), [
      file("a.png", 100),
      file("b.png"),
      file("c.png"),
    ])

    expect(names(acceptedFiles)).toEqual(["b.png", "c.png"])
    expect(names(rejectedFiles.map((r) => r.file))).toEqual(["a.png"])
    expect(rejectedFiles[0].errors).toEqual(["FILE_TOO_LARGE"])
  })

  test("accepts nothing once the limit is reached", () => {
    const { acceptedFiles, rejectedFiles } = getEventFiles(
      ctx({ maxFiles: 2 }),
      [file("c.png"), file("d.png")],
      [file("a.png"), file("b.png")],
    )

    expect(acceptedFiles).toEqual([])
    expect(names(rejectedFiles.map((r) => r.file))).toEqual(["c.png", "d.png"])
    expect(rejectedFiles.every((r) => r.errors.includes("TOO_MANY_FILES"))).toBe(true)
  })
})

describe("getRemainingFileSlots", () => {
  test("counts the slots left before maxFiles", () => {
    expect(getRemainingFileSlots(ctx({ maxFiles: 1, multiple: false }), [])).toBe(1)
    expect(getRemainingFileSlots(ctx({ maxFiles: 3 }), [file("a.png")])).toBe(2)
    expect(getRemainingFileSlots(ctx({ maxFiles: 3 }), [])).toBe(3)
  })

  test("has no slots left once maxFiles is reached", () => {
    expect(getRemainingFileSlots(ctx({ maxFiles: 2 }), [file("a.png"), file("b.png")])).toBe(0)
    expect(getRemainingFileSlots(ctx({ maxFiles: 2 }), [file("a.png"), file("b.png"), file("c.png")])).toBe(0)
  })

  test("single-file fields always have one slot", () => {
    expect(getRemainingFileSlots(ctx({ multiple: false, maxFiles: 1 }), [file("a.png")])).toBe(1)
  })
})
