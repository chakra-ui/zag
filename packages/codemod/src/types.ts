export interface Note {
  /** 1-based line in the transformed file */
  line: number
  message: string
}

export interface TransformResult {
  code: string
  /** Number of edits applied */
  changes: number
  /** Things the codemod could not rewrite safely */
  notes: Note[]
}

/** A migration the CLI can run, registered in `codemods.ts`. */
export interface Codemod {
  name: string
  /** One line for `--help` */
  description: string
  isSupportedFile: (filename: string) => boolean
  transform: (text: string, filename: string) => TransformResult
}
