<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from '../../i18n'
import { type Hsl, hexToHsl, hslToHex, parseHexInput } from '../../utils/hexColor'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{
  /** Live value while dragging or typing — preview only. */
  'update:modelValue': [value: string]
  /** Settled value (slider released, Enter, blur, preset) — persist this one. */
  commit: [value: string]
}>()

const { t } = useI18n()

/** Near-black first: the whole point is picking a board subtly off pure black. */
const PRESETS = ['#000000', '#0A0A0A', '#121212', '#1A1A1A', '#202124', '#1E1E2E', '#F5F1E8', '#FFFFFF']

// HSL is kept as its own state: a grey has no hue, so re-deriving it from the
// hex on every change would snap the hue slider back to 0 as you darken.
const hsl = ref<Hsl>(hexToHsl(props.modelValue))
const hexDraft = ref(props.modelValue)
const hexFocused = ref(false)

const current = computed(() => hslToHex(hsl.value))

watch(
  () => props.modelValue,
  (value) => {
    if (value !== current.value) hsl.value = hexToHsl(value)
    if (!hexFocused.value) hexDraft.value = value
  },
)

function setChannel(channel: keyof Hsl, raw: string, settle: boolean) {
  hsl.value = { ...hsl.value, [channel]: Number(raw) }
  const hex = current.value
  if (!hexFocused.value) hexDraft.value = hex
  emit('update:modelValue', hex)
  if (settle) emit('commit', hex)
}

function onHexInput(raw: string) {
  hexDraft.value = raw
  const hex = parseHexInput(raw)
  if (!hex) return
  hsl.value = hexToHsl(hex)
  emit('update:modelValue', hex)
}

function commitHex() {
  const hex = parseHexInput(hexDraft.value)
  if (hex) {
    hsl.value = hexToHsl(hex)
    hexDraft.value = hex
    emit('update:modelValue', hex)
    emit('commit', hex)
  } else {
    hexDraft.value = props.modelValue
  }
}

function onHexBlur() {
  hexFocused.value = false
  commitHex()
}

function blurTarget(event: KeyboardEvent) {
  ;(event.target as HTMLInputElement).blur()
}

function pickPreset(hex: string) {
  hsl.value = hexToHsl(hex)
  hexDraft.value = hex
  emit('update:modelValue', hex)
  emit('commit', hex)
}

const hueTrack =
  'linear-gradient(to right, #f00 0%, #ff0 16.7%, #0f0 33.3%, #0ff 50%, #00f 66.7%, #f0f 83.3%, #f00 100%)'
const saturationTrack = computed(
  () => `linear-gradient(to right, ${hslToHex({ ...hsl.value, s: 0 })}, ${hslToHex({ ...hsl.value, s: 100 })})`,
)
const lightnessTrack = computed(() => `linear-gradient(to right, #000, ${hslToHex({ ...hsl.value, l: 50 })}, #fff)`)

const sliders = computed(() => [
  {
    channel: 'h' as const,
    label: t('settings.whiteboardColorHue'),
    max: 360,
    step: 1,
    track: hueTrack,
    display: `${Math.round(hsl.value.h)}°`,
  },
  {
    channel: 's' as const,
    label: t('settings.whiteboardColorSaturation'),
    max: 100,
    step: 0.5,
    track: saturationTrack.value,
    display: `${hsl.value.s.toFixed(0)}%`,
  },
  {
    channel: 'l' as const,
    label: t('settings.whiteboardColorLightness'),
    max: 100,
    // Fine steps: near black, one 8-bit level is ~0.4%.
    step: 0.1,
    track: lightnessTrack.value,
    display: `${hsl.value.l.toFixed(1)}%`,
  },
])
</script>

<template>
  <div class="wb-picker">
    <div class="wb-picker-head">
      <span class="wb-picker-swatch" :style="{ background: current }" />
      <label class="wb-picker-hex" :class="{ 'wb-picker-hex--focused': hexFocused }">
        <span class="wb-picker-hex-prefix">{{ t('settings.whiteboardColorHex') }}</span>
        <input
          type="text"
          class="wb-picker-hex-input"
          spellcheck="false"
          autocomplete="off"
          maxlength="7"
          :value="hexDraft"
          :aria-label="t('settings.whiteboardColorHex')"
          @input="onHexInput(($event.target as HTMLInputElement).value)"
          @focus="hexFocused = true"
          @blur="onHexBlur"
          @keydown.enter.prevent="blurTarget"
          @keydown.escape.prevent="blurTarget"
        />
      </label>
      <div class="wb-picker-presets">
        <button
          v-for="preset in PRESETS"
          :key="preset"
          type="button"
          class="wb-picker-preset"
          :class="{ 'wb-picker-preset--active': preset === modelValue }"
          :style="{ background: preset }"
          :title="preset"
          :aria-label="preset"
          @click="pickPreset(preset)"
        />
      </div>
    </div>

    <div v-for="slider in sliders" :key="slider.channel" class="wb-picker-slider">
      <span class="wb-picker-slider-label">{{ slider.label }}</span>
      <input
        type="range"
        class="wb-picker-range"
        min="0"
        :max="slider.max"
        :step="slider.step"
        :value="hsl[slider.channel]"
        :style="{ '--track': slider.track }"
        :aria-label="slider.label"
        @input="setChannel(slider.channel, ($event.target as HTMLInputElement).value, false)"
        @change="setChannel(slider.channel, ($event.target as HTMLInputElement).value, true)"
      />
      <span class="wb-picker-slider-value">{{ slider.display }}</span>
    </div>
  </div>
</template>

<style scoped>
.wb-picker {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.25rem 0 0.15rem;
}

.wb-picker-head {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.wb-picker-swatch {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid var(--ui-control-border-hover);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.04);
}

.wb-picker-hex {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  height: 26px;
  padding: 0 0.6rem;
  border-radius: 999px;
  border: 1px solid var(--ui-control-border);
  background: var(--ui-control-bg);
  cursor: text;
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
}

.wb-picker-hex:hover {
  border-color: var(--ui-control-border-hover);
  background: var(--ui-control-bg-hover);
}

.wb-picker-hex--focused {
  border-color: var(--ui-accent-border);
  background: var(--ui-control-bg-hover);
  box-shadow: 0 0 0 2px var(--ui-accent-ring);
}

.wb-picker-hex-prefix {
  color: var(--ui-text-muted);
  font-size: 0.7rem;
}

.wb-picker-hex-input {
  width: 4.6rem;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--ui-control-text-hover);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  outline: none;
}

.wb-picker-presets {
  display: flex;
  gap: 0.3rem;
  margin-left: auto;
}

.wb-picker-preset {
  width: 18px;
  height: 18px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--ui-control-border-hover);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.wb-picker-preset:hover {
  transform: scale(1.15);
}

.wb-picker-preset--active {
  box-shadow:
    0 0 0 2px var(--ui-bg),
    0 0 0 3px var(--ui-accent);
}

.wb-picker-slider {
  display: grid;
  grid-template-columns: 5.5rem 1fr 3.2rem;
  align-items: center;
  gap: 0.6rem;
}

.wb-picker-slider-label {
  color: var(--ui-text-label);
  font-size: 0.75rem;
}

.wb-picker-slider-value {
  color: var(--ui-control-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.72rem;
  text-align: right;
}

.wb-picker-range {
  width: 100%;
  height: 22px;
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  cursor: pointer;
  outline: none;
}

.wb-picker-range::-webkit-slider-runnable-track {
  height: 8px;
  border-radius: 999px;
  background: var(--track);
  box-shadow: inset 0 0 0 1px var(--ui-control-border-hover);
}

.wb-picker-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  margin-top: -4px;
  border-radius: 50%;
  border: 2px solid #fff;
  background: transparent;
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.5),
    0 1px 3px rgba(0, 0, 0, 0.4);
  transition: transform 0.12s ease;
}

.wb-picker-range:hover::-webkit-slider-thumb,
.wb-picker-range:focus-visible::-webkit-slider-thumb {
  transform: scale(1.15);
}

.wb-picker-range::-moz-range-track {
  height: 8px;
  border-radius: 999px;
  background: var(--track);
}

.wb-picker-range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid #fff;
  background: transparent;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5);
}
</style>
