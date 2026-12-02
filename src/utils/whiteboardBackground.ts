export type WhiteboardBackground = 'white' | 'black' | 'custom'

export const WHITEBOARD_BACKGROUND_OPTIONS: WhiteboardBackground[] = ['white', 'black', 'custom']

/** A hair lighter than pure black; mirrors `DEFAULT_WHITEBOARD_CUSTOM_COLOR` in config.rs. */
export const DEFAULT_WHITEBOARD_CUSTOM_COLOR = '#121212'

const WHITEBOARD_BACKGROUND_COLORS: Record<Exclude<WhiteboardBackground, 'custom'>, string> = {
  white: '#FFFFFF',
  black: '#000000',
}

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

export function resolveWhiteboardBackground(general?: {
  whiteboardBackground?: WhiteboardBackground
}): WhiteboardBackground {
  const value = general?.whiteboardBackground
  return value === 'black' || value === 'custom' ? value : 'white'
}

/** `#RRGGBB` from config, or the default when missing / malformed. */
export function resolveWhiteboardCustomColor(general?: { whiteboardCustomColor?: string }): string {
  const value = general?.whiteboardCustomColor
  return value && HEX_COLOR.test(value) ? value.toUpperCase() : DEFAULT_WHITEBOARD_CUSTOM_COLOR
}

export function whiteboardBackgroundColor(
  background: WhiteboardBackground,
  customColor: string = DEFAULT_WHITEBOARD_CUSTOM_COLOR,
): string {
  if (background === 'custom') {
    return HEX_COLOR.test(customColor) ? customColor : DEFAULT_WHITEBOARD_CUSTOM_COLOR
  }
  return WHITEBOARD_BACKGROUND_COLORS[background]
}
