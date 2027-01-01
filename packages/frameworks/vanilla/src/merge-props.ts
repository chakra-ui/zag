import { mergeProps as zagMergeProps } from "@zag-js/core"

type Props = Record<string, any>

// `normalizeProps` lowercases handler names, so `onClick` must become `onclick` to merge with it
const lowercaseHandlers = (props: Props) => {
  const result: Props = {}
  for (const key in props) {
    result[key.startsWith("on") ? key.toLowerCase() : key] = props[key]
  }
  return result
}

export const mergeProps: typeof zagMergeProps = (...args) =>
  zagMergeProps(...args.map((props) => props && lowercaseHandlers(props))) as any
