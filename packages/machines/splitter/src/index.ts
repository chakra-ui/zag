export { anatomy } from "./splitter.anatomy"
export { connect } from "./splitter.connect"
export { machine } from "./splitter.machine"
export * from "./splitter.props"
export type {
  SplitterApi as Api,
  CursorState,
  DragState,
  ElementIds,
  ExpandCollapseDetails,
  SplitterItem as Item,
  KeyboardState,
  SplitterMachine as Machine,
  PanelData,
  PanelId,
  PanelItem,
  PanelProps,
  PanelResizeBehavior,
  PanelSize,
  SplitterProps as Props,
  ResizeDetails,
  ResizeEndDetails,
  ResizeEvent,
  ResizeReason,
  ResizeTriggerId,
  ResizeTriggerItem,
  ResizeTriggerProps,
  ResizeTriggerState,
  RootState,
  SplitterService as Service,
} from "./splitter.types"
export { getPanelLayout as layout } from "./utils/panel"
export { registry } from "./utils/registry"
export type { SplitterRegistryOptions, SplitterRegistry, HitAreaMargins } from "./utils/registry"
