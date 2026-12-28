import { expect, test } from "vitest"
import { getDroppedFiles, getFileEntries, isFile, readDroppedFiles } from "../../src/file"

type Tree = { [name: string]: Tree | null }

const unreadable = (_: unknown, onError?: (error: Error) => void) => onError?.(new Error("NotReadableError"))

const fileEntry = (name: string) => ({
  name,
  isFile: true,
  isDirectory: false,
  file: (cb: (file: File) => void) => cb(new File([""], name)),
})

const directoryEntry = (name: string, tree: Tree): any => ({
  name,
  isFile: false,
  isDirectory: true,
  createReader() {
    const batches = [Object.entries(tree).map(([n, sub]) => (sub ? directoryEntry(n, sub) : fileEntry(n))), []]
    return { readEntries: (cb: (entries: any[]) => void) => cb(batches.shift() ?? []) }
  },
})

test("getFileEntries / relativePath keeps nested directory separators", async () => {
  const items = [
    { kind: "file", webkitGetAsEntry: () => directoryEntry("a", { "x.txt": null, b: { c: { "d.txt": null } } }) },
  ] as unknown as DataTransferItemList
  const files = (await getFileEntries(items, true)).flat(Infinity) as Array<File & { relativePath: string }>
  expect(files.map((file) => file.relativePath).sort()).toEqual(["a/b/c/d.txt", "a/x.txt"])
})

test("readDroppedFiles / keeps the files of nested folders", async () => {
  const tree = { "1.txt": null, b: { "2.txt": null, c: { "3.txt": null } } }
  const items = [{ kind: "file", webkitGetAsEntry: () => directoryEntry("a", tree) }]
  const files = await new Promise<File[]>((resolve) => {
    readDroppedFiles({ items } as unknown as DataTransfer, true, resolve)
  })
  expect(files).toMatchObject([
    { relativePath: "a/1.txt" },
    { relativePath: "a/b/2.txt" },
    { relativePath: "a/b/c/3.txt" },
  ])
})

test("getFileEntries / skips a file that can't be read", async () => {
  const items = [
    { kind: "file", webkitGetAsEntry: () => ({ ...fileEntry("locked.txt"), file: unreadable }) },
    { kind: "file", webkitGetAsEntry: () => fileEntry("x.txt") },
  ] as unknown as DataTransferItemList
  const files = await getFileEntries(items, true)
  expect(files.filter(Boolean)).toMatchObject([{ relativePath: "x.txt" }])
})

test("getFileEntries / keeps the rest of a folder when an entry can't be read", async () => {
  const entries = [
    fileEntry("x.txt"),
    { ...fileEntry("locked.txt"), file: unreadable },
    { ...directoryEntry("locked", {}), createReader: () => ({ readEntries: unreadable }) },
  ]
  const batches = [entries, []]
  const folder = {
    ...directoryEntry("a", {}),
    createReader: () => ({ readEntries: (cb: (entries: any[]) => void) => cb(batches.shift() ?? []) }),
  }
  const items = [{ kind: "file", webkitGetAsEntry: () => folder }] as unknown as DataTransferItemList
  const files = (await getFileEntries(items, true)).flat()
  expect(files.filter(Boolean)).toMatchObject([{ relativePath: "a/x.txt" }])
})

test("getFileEntries / skips the files the OS leaves in folders", async () => {
  const tree = { "a.txt": null, ".DS_Store": null, "Thumbs.db": null, b: { "desktop.ini": null, "c.txt": null } }
  const items = [
    { kind: "file", webkitGetAsEntry: () => directoryEntry("dir", tree) },
  ] as unknown as DataTransferItemList
  const files = (await getFileEntries(items, true)).flat(Infinity) as File[]
  expect(files.map((file) => file.name).sort()).toEqual(["a.txt", "c.txt"])
})

test("getFileEntries / reads a file that has no entry", async () => {
  const items = [{ kind: "file", webkitGetAsEntry: () => null, getAsFile: () => ({ name: "a.txt" }) as File }]
  const files = (await getFileEntries(items as unknown as DataTransferItemList, false)).flat(Infinity) as File[]
  expect(files.map((file) => file.name)).toEqual(["a.txt"])
})

test("getFileEntries / stops reading a dropped folder at 1000 files", async () => {
  const folder = (prefix: string, count: number) =>
    Object.fromEntries(Array.from({ length: count }, (_, i) => [`${prefix}${i}.txt`, null]))
  const tree = { ...folder("a", 600), nested: folder("b", 405) }
  const items = [
    { kind: "file", webkitGetAsEntry: () => directoryEntry("dir", tree) },
  ] as unknown as DataTransferItemList
  const files = (await getFileEntries(items, true)).flat(Infinity).filter(Boolean)
  expect(files).toHaveLength(1000)
})

test("getDroppedFiles / returns plain files right away and skips folders", () => {
  const items = [
    { kind: "file", webkitGetAsEntry: () => fileEntry("a.txt"), getAsFile: () => new File([""], "a.txt") },
    { kind: "file", webkitGetAsEntry: () => directoryEntry("dir", { "b.txt": null }), getAsFile: () => null },
    { kind: "string", webkitGetAsEntry: () => null, getAsFile: () => null },
  ] as unknown as DataTransferItemList
  const files = getDroppedFiles(items) as Array<File & { relativePath: string }>
  expect(files.map((file) => file.relativePath)).toEqual(["a.txt"])
})

test("isFile / tells files from other values", () => {
  expect(isFile(new File([""], "a.txt"))).toBe(true)
  expect(isFile(new Blob([""]))).toBe(false)
  expect(isFile({ name: "a.txt" })).toBe(false)
  expect(isFile(null)).toBe(false)
})
