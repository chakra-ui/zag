import { ListCollection } from "./collection"
import type { CollectionItem, CollectionOptions } from "../types"

export interface GridCollectionOptions<T> extends CollectionOptions<T> {
  /**
   * The number of columns in the grid
   */
  columnCount: number
}

export interface GridCell {
  row: number
  column: number
}

/** Rows for one `items` array. Each group starts a new row, matching how grouped grids render. */
interface GridLayout<T> {
  source: T[]
  rows: T[][]
  /** Row and column of each item, by its index in display order */
  rowOf: Uint32Array
  columnOf: Uint32Array
}

export class GridCollection<T extends CollectionItem = CollectionItem> extends ListCollection<T, GridCollection<T>> {
  /** The number of columns. Create a new collection to change it. */
  readonly columnCount: number
  private layout: GridLayout<T> | null = null

  constructor(options: GridCollectionOptions<T>) {
    super(options)
    this.columnCount = Math.max(1, Math.floor(options.columnCount) || 1)
  }

  protected override createCollection(items: T[]): GridCollection<T> {
    return new GridCollection({ ...this.options, items, columnCount: this.columnCount })
  }

  private getLayout(): GridLayout<T> {
    if (this.layout?.source === this.items) return this.layout

    const columnCount = this.columnCount
    const size = this.items.length
    const groups = this.getGroupedItems()

    const rows: T[][] = []
    const rowOf = new Uint32Array(size)
    const columnOf = new Uint32Array(size)
    let index = 0

    for (const items of groups) {
      for (let start = 0; start < items.length; start += columnCount) {
        const row = items.slice(start, start + columnCount)
        for (let column = 0; column < row.length; column++) {
          rowOf[index] = rows.length
          columnOf[index] = column
          index++
        }
        rows.push(row)
      }
    }

    this.layout = { source: this.items, rows, rowOf, columnOf }
    return this.layout
  }

  /** Returns the rows of the grid. Treat as immutable. */
  getRows(): T[][] {
    return this.getLayout().rows
  }

  /** Returns the number of rows in the grid */
  getRowCount(): number {
    return this.getLayout().rows.length
  }

  /** Returns the item at a row and column, or `null` when the cell is empty */
  getCell(row: number, column: number): T | null {
    return this.getLayout().rows[row]?.[column] ?? null
  }

  /** Returns the display-order index of the item at a row and column, or `-1` */
  getCellIndex(row: number, column: number): number {
    const item = this.getCell(row, column)
    return item == null ? -1 : this.indexOf(this.getItemValue(item))
  }

  /** Returns the row and column of a value, or `null` when it isn't in the grid */
  getValueCell(value: string): GridCell | null {
    const index = this.indexOf(value)
    if (index === -1) return null
    const { rowOf, columnOf } = this.getLayout()
    return { row: rowOf[index], column: columnOf[index] }
  }

  /** Returns the index of the first enabled column in a row, or `null` */
  getFirstEnabledColumnIndex(row: number): number | null {
    const cells = this.getLayout().rows[row]
    if (!cells) return null
    for (let column = 0; column < cells.length; column++) {
      if (!this.getItemDisabled(cells[column])) return column
    }
    return null
  }

  /** Returns the index of the last enabled column in a row, or `null` */
  getLastEnabledColumnIndex(row: number): number | null {
    const cells = this.getLayout().rows[row]
    if (!cells) return null
    for (let column = cells.length - 1; column >= 0; column--) {
      if (!this.getItemDisabled(cells[column])) return column
    }
    return null
  }

  /** Returns the value one row up, skipping disabled cells. `null` at the top unless `loop` is set. */
  getPreviousRowValue(value: string, loop = false): string | null {
    return this.getRowValue(value, -1, loop)
  }

  /** Returns the value one row down, skipping disabled cells. `null` at the bottom unless `loop` is set. */
  getNextRowValue(value: string, loop = false): string | null {
    return this.getRowValue(value, 1, loop)
  }

  private getRowValue(value: string, step: 1 | -1, loop: boolean): string | null {
    const index = this.indexOf(value)
    if (index === -1) return null

    const { rows, rowOf, columnOf } = this.getLayout()
    const count = rows.length
    const column = columnOf[index]
    let row = rowOf[index]

    for (let i = 1; i < count; i++) {
      row += step
      if (row < 0 || row >= count) {
        if (!loop) return null
        row = step === 1 ? 0 : count - 1
      }

      // A shorter row has no cell in this column; use its last enabled one
      const cells = rows[row]
      let item: T | undefined = cells[column]
      if (item === undefined) {
        const last = this.getLastEnabledColumnIndex(row)
        item = last == null ? undefined : cells[last]
      }

      if (item !== undefined && !this.getItemDisabled(item)) return this.getItemValue(item)
    }

    return null
  }
}

export function createGridCollection<T extends CollectionItem = CollectionItem>(
  options: GridCollectionOptions<T>,
): GridCollection<T> {
  return new GridCollection(options)
}

export function isGridCollection(v: any): v is GridCollection<any> {
  return v instanceof GridCollection
}
