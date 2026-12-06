export { anatomy } from "./number-flow.anatomy"
export { connect } from "./number-flow.connect"
export { machine } from "./number-flow.machine"
export * from "./number-flow.props"
export type {
  NumberFlowApi as Api,
  AriaLive,
  NumberFlowMachine as Machine,
  NumberFlowProps as Props,
  NumberFlowService as Service,
  SpinDetails,
  DigitCellProps,
  ElementIds,
  RootState,
  SymbolProps,
  DigitProps,
  DigitTrackProps,
  SpinTimingOptions,
  TimingOptions,
} from "./number-flow.types"
export { isDigitSegment, isSymbolSegment } from "./utils/segments"
export type { DigitCell, DigitSegment, Segment, SegmentPresence, SpinMode, SymbolSegment } from "./utils/segments"
