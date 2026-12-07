import type { ColorType } from "./types"

// Where each hue name starts on the OKLCH hue circle
const HUES: [start: number, name: string][] = [
  [0, "pink"],
  [15, "red"],
  [48, "orange"],
  [94, "yellow"],
  [135, "green"],
  [175, "cyan"],
  [264, "blue"],
  [284, "purple"],
  [320, "magenta"],
  [349, "pink"],
]

function getHueName(hue: number, lightness: number) {
  const index = HUES.findLastIndex(([start]) => hue >= start)
  const [start, name] = HUES[index]
  const [end, next] = HUES[index + 1] ?? [360, HUES[0][1]]

  if (name === "orange" && lightness < 0.68) return "brown"

  // Past mid-band, name both, like "blue purple"
  const leans = hue - start > (end - start) / 2 && next !== name
  return leans ? `${name} ${next}` : name
}

function getLightnessName(lightness: number) {
  if (lightness < 0.3) return "very dark"
  if (lightness < 0.55) return "dark"
  if (lightness < 0.7) return ""
  if (lightness < 0.85) return "light"
  return "very light"
}

function getChromaName(chroma: number, lightness: number) {
  if (chroma < 0.1) return lightness >= 0.7 ? "pale" : "grayish"
  if (chroma >= 0.15) return "vibrant"
  return ""
}

/** An English description of a color, like "dark vibrant blue" */
export function getColorName(color: ColorType): string {
  const oklch = color.toFormat("oklch")
  const lightness = oklch.getChannelValue("lightness")
  const chroma = oklch.getChannelValue("chroma")
  const alpha = color.getChannelValue("alpha")

  let name: string
  if (lightness > 0.999) name = "white"
  else if (lightness < 0.001) name = "black"
  else if (chroma < 0.001) name = [getLightnessName(lightness), "gray"].filter(Boolean).join(" ")
  else {
    const hue = getHueName(oklch.getChannelValue("hue"), lightness)
    name = [getLightnessName(lightness), getChromaName(chroma, lightness), hue].filter(Boolean).join(" ")
  }

  if (alpha >= 1) return name
  if (alpha <= 0) return "transparent"
  return `${name}, ${Math.round((1 - alpha) * 100)}% transparent`
}
