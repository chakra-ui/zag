import { writeFileSync } from "fs"
import { join } from "path"
import { ModuleKind, ModuleResolutionKind, Node, Project, Type } from "ts-morph"

// Utility page id → the option types its page documents, by file
const utilities: Record<string, Record<string, string[]>> = {
  query: { "packages/utilities/core/src/query/types.ts": ["GrammarOptions", "FilterConfig"] },
  search: {
    "packages/utilities/core/src/search/filter.ts": ["FilterOptions"],
    "packages/utilities/core/src/search/types.ts": ["FuzzySearchOptions"],
    "packages/utilities/core/src/search/typeahead.ts": ["TypeaheadOptions"],
  },
  "format-bytes": { "packages/utilities/core/src/i18n/format-bytes.ts": ["FormatBytesOptions"] },
  "format-time": { "packages/utilities/core/src/i18n/format-time.ts": ["FormatTimeOptions"] },
  locale: { "packages/utilities/core/src/i18n/track-locale.ts": ["LocaleOptions"] },
  range: { "packages/utilities/core/src/range/types.ts": ["RangeScaleOptions", "RangeTicksOptions"] },
  storage: { "packages/utilities/dom-query/src/storage/types.ts": ["StorageOptions", "CookieStorageOptions"] },
  "focus-trap": { "packages/utilities/dom-query/src/focus-trap/index.ts": ["TrapFocusOptions"] },
  dismissable: {
    "packages/utilities/dom-query/src/dismissable/dismissable-layer.ts": [
      "DismissableElementOptions",
      "PersistentLayerOptions",
    ],
  },
  "inert-outside": { "packages/utilities/dom-query/src/inert/index.ts": ["InertOutsideOptions"] },
  "live-region": { "packages/utilities/dom-query/src/live-region/live-region.ts": ["LiveRegionOptions"] },
  press: { "packages/utilities/dom-query/src/press/track-press.ts": ["TrackPressOptions"] },
  "long-press": { "packages/utilities/dom-query/src/press/types.ts": ["TrackLongPressOptions"] },
  drag: { "packages/utilities/dom-query/src/drag/types.ts": ["TrackDragOptions"] },
  "input-mask": {
    "packages/utilities/dom-query/src/mask/track-input-mask.ts": ["TrackInputMaskOptions"],
    "packages/utilities/dom-query/src/mask/pattern.ts": ["PatternMaskOptions"],
    "packages/utilities/dom-query/src/mask/number.ts": ["NumberMaskOptions"],
  },
  swipe: {
    "packages/utilities/dom-query/src/swipe/types.ts": ["TrackSwipeOptions"],
    "packages/utilities/dom-query/src/swipe/release.ts": ["DismissSwipeOptions", "SettleSwipeOptions"],
  },
  positioning: {
    "packages/utilities/popper/src/types.ts": ["PositioningOptions"],
    "packages/utilities/popper/src/inline.ts": ["InlineOptions", "InlineRectCoordsOptions"],
  },
  hotkeys: {
    "packages/utilities/hotkeys/src/types.ts": ["HotkeyStoreOptions", "HotkeyOptions"],
    "packages/utilities/hotkeys/src/recorder.ts": ["HotkeyRecorderOptions"],
    "packages/utilities/hotkeys/src/format.ts": ["FormatHotkeyOptions"],
  },
  "list-collection": { "packages/utilities/collection/src/types.ts": ["CollectionOptions"] },
  "grid-collection": { "packages/utilities/collection/src/list/grid.ts": ["GridCollectionOptions"] },
  "page-list-collection": { "packages/utilities/collection/src/list/page.ts": ["PageListCollectionOptions"] },
  "tree-collection": { "packages/utilities/collection/src/types.ts": ["TreeCollectionOptions"] },
  virtualizer: {
    "packages/utilities/virtualizer/src/types.ts": [
      "ListVirtualizerOptions",
      "GridVirtualizerOptions",
      "TableVirtualizerOptions",
      "WaterfallVirtualizerOptions",
    ],
    "packages/utilities/virtualizer/src/window-virtualizer.ts": ["WindowVirtualizerOptions"],
  },
}

type PropDoc = { type: string; description: string; defaultValue?: string }

const trimType = (value: string) => value.replace(/import\("[^"]*"\)\./g, "")

function getProps(node: Node, type: Type) {
  const result: Record<string, PropDoc> = {}

  for (const property of type.getProperties()) {
    // props mapped through `Omit` or `Partial` have no value declaration of their own
    const declaration = property.getValueDeclaration() ?? property.getDeclarations()[0]

    // the written annotation keeps aliases that the checker would expand
    let text: string | undefined
    if (declaration && Node.isPropertySignature(declaration)) {
      const annotation = declaration.getTypeNode()?.getText()
      if (annotation) {
        text =
          declaration.hasQuestionToken() && !/\bundefined\b/.test(annotation) ? `${annotation} | undefined` : annotation
      }
    }
    text ??= property.getTypeAtLocation(node).getText(node)
    if (!text) continue

    // inherited from the platform's own types, like `Intl.CollatorOptions`
    if (declaration?.getSourceFile().isInNodeModules()) continue

    const [description] = property.compilerSymbol.getDocumentationComment(undefined)
    const [defaultValue] =
      property
        .getJsDocTags()
        .find((tag) => tag.getName() === "default")
        ?.getText() ?? []

    result[property.getName()] = {
      type: trimType(text),
      description: description?.text ?? "",
    }
    if (defaultValue) result[property.getName()].defaultValue = defaultValue.text
  }

  return result
}

function main() {
  const project = new Project({
    compilerOptions: { module: ModuleKind.ESNext, moduleResolution: ModuleResolutionKind.Bundler },
  })

  for (const files of Object.values(utilities)) {
    for (const file of Object.keys(files)) project.addSourceFileAtPath(file)
  }
  // inherited props (`extends Omit<…>`) live in the imported files
  project.resolveSourceFileDependencies()

  const result: Record<string, Record<string, Record<string, PropDoc>>> = {}

  for (const [page, files] of Object.entries(utilities)) {
    result[page] = {}

    for (const [file, names] of Object.entries(files)) {
      const sourceFile = project.getSourceFileOrThrow(file)

      for (const name of names) {
        const node = sourceFile.getInterface(name) ?? sourceFile.getTypeAlias(name)
        if (!node) throw new Error(`${name} not found in ${file}`)
        result[page][name] = getProps(node, node.getType())
      }
    }
  }

  const outPath = join(process.cwd(), "packages", "docs", "data", "utilities.json")
  writeFileSync(outPath, JSON.stringify(result, null, 2) + "\n")
}

main()
