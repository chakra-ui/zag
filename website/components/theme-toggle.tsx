import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { LuMoon, LuSun } from "react-icons/lu"
import { css } from "styled-system/css"

const fallback = css({
  w: "8",
  h: "8",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  bg: "transparent",
  color: "text.muted",
  cursor: "pointer",
  _hover: { color: "text.bold" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "border.primary.bold",
  },
  "& svg": { boxSize: "4" },
})

export function ThemeToggle(props: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = resolvedTheme === "dark"
  const label = mounted
    ? `Switch to ${isDark ? "light" : "dark"} mode`
    : "Toggle color mode"

  return (
    <button
      type="button"
      className={props.className ?? fallback}
      aria-label={label}
      title={label}
      disabled={!mounted}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {/* the theme class is set before paint */}
      <LuMoon aria-hidden className={css({ _dark: { display: "none" } })} />
      <LuSun
        aria-hidden
        className={css({ display: "none", _dark: { display: "block" } })}
      />
    </button>
  )
}
