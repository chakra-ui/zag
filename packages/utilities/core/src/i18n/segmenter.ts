import { cached } from "./cache"

const getSegmenter = /*#__PURE__*/ cached<Intl.SegmenterOptions, typeof Intl.Segmenter>(Intl.Segmenter)

/**
 * Returns a cached `Intl.Segmenter`.
 */
export function createSegmenter(locale: string = "en-US", options: Intl.SegmenterOptions = {}): Intl.Segmenter {
  return getSegmenter(locale, options)
}
