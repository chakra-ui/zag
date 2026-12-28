import { expect, test } from "vitest"
import { getFileEntries } from "../src/data-transfer"

type Tree = { [name: string]: Tree | null }

const unreadable = (_: unknown, onError?: (error: Error) => void) => onError?.(new Error("NotReadableError"))

const fileEntry = (name: string) => ({
  name,
  isFile: true,
  isDirectory: false,
  file: (cb: (file: File) => void) => cb({ name } as File),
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

test("getFileEntries / skips a file that can't be read", async () => {
  const items = [
    { kind: "file", webkitGetAsEntry: () => ({ ...fileEntry("locked.txt"), file: unreadable }) },
    { kind: "file", webkitGetAsEntry: () => fileEntry("x.txt") },
  ] as unknown as DataTransferItemList
  const files = await getFileEntries(items, true)
  expect(files.filter(Boolean)).toMatchObject([{ relativePath: "x.txt" }])
})

test("getFileEntries / keeps the rest of a directory when an entry can't be read", async () => {
  const entries = [
    fileEntry("x.txt"),
    { ...fileEntry("locked.txt"), file: unreadable },
    { ...directoryEntry("locked", {}), createReader: () => ({ readEntries: unreadable }) },
  ]
  const batches = [entries, []]
  const directory = {
    ...directoryEntry("a", {}),
    createReader: () => ({ readEntries: (cb: (entries: any[]) => void) => cb(batches.shift() ?? []) }),
  }
  const items = [{ kind: "file", webkitGetAsEntry: () => directory }] as unknown as DataTransferItemList
  const files = (await getFileEntries(items, true)).flat(Infinity)
  expect(files.filter(Boolean)).toMatchObject([{ relativePath: "a/x.txt" }])
})
