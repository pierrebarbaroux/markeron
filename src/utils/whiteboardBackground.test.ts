import { describe, expect, it } from 'vitest'
import {
  DEFAULT_WHITEBOARD_CUSTOM_COLOR,
  resolveWhiteboardBackground,
  resolveWhiteboardCustomColor,
  whiteboardBackgroundColor,
} from './whiteboardBackground'

describe('whiteboardBackground', () => {
  it('defaults to white', () => {
    expect(resolveWhiteboardBackground()).toBe('white')
  })

  it('reads explicit whiteboardBackground', () => {
    expect(resolveWhiteboardBackground({ whiteboardBackground: 'black' })).toBe('black')
    expect(resolveWhiteboardBackground({ whiteboardBackground: 'white' })).toBe('white')
    expect(resolveWhiteboardBackground({ whiteboardBackground: 'custom' })).toBe('custom')
  })

  it('maps backgrounds to solid colors', () => {
    expect(whiteboardBackgroundColor('white')).toBe('#FFFFFF')
    expect(whiteboardBackgroundColor('black')).toBe('#000000')
  })

  it('uses the custom color for the custom background', () => {
    expect(whiteboardBackgroundColor('custom', '#1A1B1C')).toBe('#1A1B1C')
    expect(whiteboardBackgroundColor('custom')).toBe(DEFAULT_WHITEBOARD_CUSTOM_COLOR)
    expect(whiteboardBackgroundColor('custom', 'red')).toBe(DEFAULT_WHITEBOARD_CUSTOM_COLOR)
  })

  it('resolves the custom color from config, falling back on garbage', () => {
    expect(resolveWhiteboardCustomColor({ whiteboardCustomColor: '#0a0b0c' })).toBe('#0A0B0C')
    expect(resolveWhiteboardCustomColor({ whiteboardCustomColor: '#123' })).toBe(DEFAULT_WHITEBOARD_CUSTOM_COLOR)
    expect(resolveWhiteboardCustomColor()).toBe(DEFAULT_WHITEBOARD_CUSTOM_COLOR)
  })
})
