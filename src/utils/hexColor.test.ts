import { describe, expect, it } from 'vitest'
import { hexToHsl, hslToHex, parseHexInput } from './hexColor'

describe('parseHexInput', () => {
  it('accepts 6 digits with or without #, any case, padded with spaces', () => {
    expect(parseHexInput('#121212')).toBe('#121212')
    expect(parseHexInput('1a1b1c')).toBe('#1A1B1C')
    expect(parseHexInput('  #abcdef ')).toBe('#ABCDEF')
  })

  it('expands 3-digit shorthand', () => {
    expect(parseHexInput('#123')).toBe('#112233')
    expect(parseHexInput('fff')).toBe('#FFFFFF')
  })

  it('rejects anything else', () => {
    expect(parseHexInput('')).toBeNull()
    expect(parseHexInput('#12345')).toBeNull()
    expect(parseHexInput('#GGGGGG')).toBeNull()
    expect(parseHexInput('red')).toBeNull()
  })
})

describe('hex ↔ hsl', () => {
  it('converts known colors', () => {
    expect(hslToHex({ h: 0, s: 100, l: 50 })).toBe('#FF0000')
    expect(hslToHex({ h: 120, s: 100, l: 50 })).toBe('#00FF00')
    expect(hslToHex({ h: 240, s: 100, l: 50 })).toBe('#0000FF')
    expect(hslToHex({ h: 0, s: 0, l: 0 })).toBe('#000000')
    expect(hslToHex({ h: 0, s: 0, l: 100 })).toBe('#FFFFFF')
  })

  it('reads greys as zero saturation', () => {
    const hsl = hexToHsl('#121212')
    expect(hsl.s).toBe(0)
    expect(hsl.l).toBeCloseTo(7.06, 1)
  })

  it('round-trips every sampled color exactly', () => {
    for (const hex of ['#121212', '#0A0B0C', '#1E1E2E', '#FF8800', '#336699', '#FFFFFF', '#000000']) {
      expect(hslToHex(hexToHsl(hex))).toBe(hex)
    }
  })

  it('clamps and wraps out-of-range inputs', () => {
    expect(hslToHex({ h: 360, s: 100, l: 50 })).toBe('#FF0000')
    expect(hslToHex({ h: -120, s: 100, l: 50 })).toBe('#0000FF')
    expect(hslToHex({ h: 0, s: 150, l: -5 })).toBe('#000000')
  })
})
