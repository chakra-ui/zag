import { clampValue } from "@zag-js/utils/number"
import type { PlayingChangeReason } from "./carousel.types"

/* -----------------------------------------------------------------------------
 * Pages
 * -----------------------------------------------------------------------------*/

export const getSlidesPerMove = ({ slidesPerMove, slidesPerPage }: SlidesPerMoveOptions) =>
  slidesPerMove === "auto" ? Math.floor(slidesPerPage) : slidesPerMove

/** The first slide of each page, before anything is measured */
export function getPageSnapPoints({ count, slidesPerMove, slidesPerPage }: PageSnapPointsOptions) {
  const perMove = getSlidesPerMove({ slidesPerMove, slidesPerPage })
  if (count == null || slidesPerPage <= 0 || perMove <= 0) return []

  const snapPoints: number[] = []
  for (let index = 0; index + slidesPerPage <= count; index += perMove) {
    snapPoints.push(index)
  }
  return snapPoints
}

export function getPageForIndex({ index, perMove, pageCount }: PageForIndexOptions) {
  if (perMove <= 0 || pageCount <= 0) return
  return clampValue(Math.floor(index / perMove), 0, pageCount - 1)
}

export const isSnapTarget = ({ index, perMove }: SnapTargetOptions) => (index + perMove) % perMove === 0

/** Copies per end for a seamless loop: a page plus a move, so the next page past either end is always there */
export const getCloneCount = ({ count, slidesPerPage, perMove }: CloneCountOptions) =>
  count <= slidesPerPage ? 0 : Math.min(count, Math.ceil(slidesPerPage) + perMove)

/* -----------------------------------------------------------------------------
 * Dragging
 * -----------------------------------------------------------------------------*/

const FLICK_VELOCITY = 0.3
const FLICK_DISTANCE = 10

/** The release velocity in scroll units per ms, or 0 when the drag was too short or slow to be a flick */
export function getFlickVelocity({ velocity, distance }: FlickVelocityOptions) {
  const isFlick = Math.abs(distance) >= FLICK_DISTANCE && Math.abs(velocity) >= FLICK_VELOCITY
  return isFlick ? velocity : 0
}

/* -----------------------------------------------------------------------------
 * Autoplay
 * -----------------------------------------------------------------------------*/

/** Maps the event that started or stopped autoplay to the reason `onPlayingChange` reports */
export function getPlayingChangeReason(event: PlayingChangeEvent): PlayingChangeReason | undefined {
  switch (event.type) {
    case "AUTOPLAY.START":
    case "AUTOPLAY.PAUSE":
      return (event.src as PlayingChangeReason | undefined) ?? "script"
    case "VIEWPORT.FOCUS":
      return "focus"
    case "PAGE.NEXT":
    case "PAGE.PREV":
    case "PAGE.SET":
    case "INDEX.SET":
    case "DRAGGING.START":
      return "interaction"
  }
}

/* -----------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------*/

export interface SlidesPerMoveOptions {
  slidesPerMove: number | "auto"
  slidesPerPage: number
}

export interface PageSnapPointsOptions extends SlidesPerMoveOptions {
  count: number | undefined
}

export interface PageForIndexOptions {
  index: number
  perMove: number
  pageCount: number
}

export interface SnapTargetOptions {
  index: number
  perMove: number
}

export interface CloneCountOptions {
  count: number
  slidesPerPage: number
  perMove: number
}

export interface FlickVelocityOptions {
  velocity: number
  distance: number
}

export interface PlayingChangeEvent {
  type: string
  src?: string | undefined
}
