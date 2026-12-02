export interface Hsl {
  /** 0–360 */
  h: number
  /** 0–100 */
  s: number
  /** 0–100 */
  l: number
}

/**
 * Reads what someone typed into a hex field: `#` optional, 3 or 6 digits,
 * surrounding spaces ignored. Returns `#RRGGBB` uppercase, or null.
 */
export function parseHexInput(raw: string): string | null {
  const digits = raw.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{6}$/.test(digits)) return `#${digits.toUpperCase()}`
  if (/^[0-9a-fA-F]{3}$/.test(digits)) {
    return `#${[...digits]
      .map((c) => c + c)
      .join('')
      .toUpperCase()}`
  }
  return null
}

export function hexToHsl(hex: string): Hsl {
  const value = parseHexInput(hex) ?? '#000000'
  const r = Number.parseInt(value.slice(1, 3), 16) / 255
  const g = Number.parseInt(value.slice(3, 5), 16) / 255
  const b = Number.parseInt(value.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return { h: 0, s: 0, l: l * 100 }
  const s = d / (1 - Math.abs(2 * l - 1))
  let h: number
  if (max === r) h = ((g - b) / d) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  h *= 60
  if (h < 0) h += 360
  return { h, s: s * 100, l: l * 100 }
}

export function hslToHex({ h, s, l }: Hsl): string {
  const sat = Math.min(Math.max(s, 0), 100) / 100
  const light = Math.min(Math.max(l, 0), 100) / 100
  const hue = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * light - 1)) * sat
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = light - c / 2
  const [r, g, b] =
    hue < 60
      ? [c, x, 0]
      : hue < 120
        ? [x, c, 0]
        : hue < 180
          ? [0, c, x]
          : hue < 240
            ? [0, x, c]
            : hue < 300
              ? [x, 0, c]
              : [c, 0, x]
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}
