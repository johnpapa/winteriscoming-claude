import type { ThemeColors, ThemeSetArgs } from 'claude-code'

import { checkColors, makeColors } from './make-colors.js'

// The colors come from johnpapa/vscode-winteriscoming: Dark Blue in dark mode, Light in light mode. A few are deeper or
// lighter than the originals so words on them can be read.
// The app draws its page in surface-1, not in surface-0.
const made = makeColors({
  label: 'Winter is Coming',
  dark: {
    gray: {
      anchors: {
        'surface-0': '#010e1a', // tab.inactiveBackground
        'surface-1': '#011627', // editor.background
        'surface-2': '#0d2137', // editorInlayHint.background
        'surface-3': '#0b2942', // editorWidget.background
        'text-primary': '#d6deeb', // foreground
        'text-secondary': '#a7dbf7', // editor.foreground
        'text-muted': '#7799bb', // sideBar.foreground
      },
      stops: { 0: '#f2f9ff' }, // lines, tracks and hovers are washes of this one
    },
    // A seed's shades are worked out from it. The stops pin the ones the app writes with (250, 300) and fills with (450).
    roles: {
      // The theme's #219fd5 is too light under white words (3:1), so buttons take a deeper shade of it.
      accent: { seed: '#219fd5', stops: { 300: '#4fb4d8', 450: '#1a7faa' } },
      danger: { seed: '#ef5350', stops: { 250: '#f97583', 450: '#ef5350', 500: '#f97583' } },
      success: { seed: '#22da6e', stops: { 250: '#8dec95' } },
      warning: { seed: '#ffca28', stops: { 300: '#ffcb6b' } },
      pro: { seed: '#c792ea', stops: { 250: '#c792ea', 300: '#c792ea' } },
    },
    git: { added: '#22da6e', removed: '#f97583', modified: '#6dbdfa', merged: '#d29ffc', closed: '#f97583', conflicting: '#ffcb6b', draft: '#cbcdd2' },
  },
  light: {
    gray: {
      anchors: {
        // The theme's page is pure white. An icy tint is easier on the eyes and lets cards stand out.
        'surface-0': '#e9f0f7',
        'surface-1': '#f4f8fc',
        'surface-2': '#ffffff', // editor.background
        'text-primary': '#002339', // default code color
        'text-secondary': '#1857a4', // foreground
        'text-muted': '#4a668f', // method names
      },
    },
    roles: {
      accent: { seed: '#236ebf', stops: { 450: '#236ebf', 600: '#1857a4' } },
      danger: { seed: '#de3d3b', stops: { 600: '#b31d28' } },
      success: { seed: '#22863a', stops: { 450: '#22863a', 600: '#296d31' } },
      warning: { seed: '#df8618', stops: { 200: '#df8618', 600: '#924205' } },
      pro: { seed: '#7c2cbd', stops: { 600: '#7c2cbd' } },
    },
    git: { added: '#296d31', removed: '#b31d28', modified: '#1857a4', merged: '#7c2cbd', closed: '#b31d28', conflicting: '#924205', draft: '#37567c' },
  },
})

export const problems: string[] = made.problems

const MODES = ['light', 'dark'] as const

/** The app's own colors, to tell which ones another mod changed. */
const STOCK = makeColors({ label: 'Stock', light: {}, dark: {} }).theme.inputs

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, 'bg-user-message': '#cee1f0', 'text-user-message': '#0d3464' },
    dark: { ...made.theme.inputs.dark, 'bg-user-message': '#0d304d', 'text-user-message': '#d6deeb' },
  },
}

const FILL = { backgroundColor: 'surface-1', padding: 0 } as const
const HEADING = { Heading: { color: 'text-secondary' } } as const

export const LOOK: ThemeSetArgs = {
  colors: COLORS,
  // The page's own color, so the chat looks the same. On macOS the app's sidebar is gray glass in a look with no
  // backdrop, and a shade of the page in a look with one.
  backdrop: { color: 'surface-1' },
  // Over a backdrop the app drops a heading's color, unless a solid fill is under the words.
  style: { ...HEADING, AssistantMessage: FILL },
}

const channels = (hex: string): number[] => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16))

const mix = (from: string, to: string, share: number): string =>
  `#${channels(from)
    .map((value, i) => Math.round(value + ((channels(to)[i] ?? 0) - value) * share).toString(16).padStart(2, '0'))
    .join('')}`

/** `color`, moved by as much as `to` differs from `from`. */
const moved = (color: string, from: string, to: string): string =>
  `#${channels(color)
    .map((value, i) => value + (channels(to)[i] ?? 0) - (channels(from)[i] ?? 0))
    .map(value => Math.min(255, Math.max(0, value)).toString(16).padStart(2, '0'))
    .join('')}`

const light = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = channels(hex).map(value => (value <= 10 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4))

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG's contrast between two colors, from 1 to 21. */
export const contrast = (a: string, b: string): number => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)

/** The least contrast for words of any size (WCAG AA). */
const READABLE = 4.5

// Where the app draws links: the shade it writes them in, the page, and the panel that is hardest to read on.
const LINK = {
  light: { ink: 'role-accent-600', page: 'gray-10', panel: 'gray-20', toward: '#000000' },
  dark: { ink: 'role-accent-300', page: 'gray-850', panel: 'gray-800', toward: '#ffffff' },
} as const

/**
 * Another mod's accent as a link, moved only as far toward white or black as it takes to read on these surfaces. It
 * isn't only for looks: the app drops a whole theme when one link in it is under 3:1.
 */
function readable(inputs: Record<string, string>, mode: 'light' | 'dark'): Record<string, string> {
  const { ink, panel, toward } = LINK[mode]
  const color = inputs[ink] ?? toward
  const surface = inputs[panel] ?? toward
  // A chip is a wash of the accent, 12% strong, over the panel.
  const chip = mix(surface, inputs['role-accent-450'] ?? color, 0.12)

  for (let share = 0; share < 1; share += 0.04) {
    const shade = mix(color, toward, share)

    if (contrast(shade, surface) >= READABLE && contrast(shade, chip) >= READABLE) {
      return { [ink]: shade }
    }
  }

  return { [ink]: toward }
}

const GROUPS = [
  ['bg-user-message', 'text-user-message'],
  ...['accent', 'danger', 'success', 'warning', 'pro'].map(role => [`role-${role}-fill`, `role-${role}-fill-hover`, `role-${role}-on`]),
]

/** A style's rule, or its list of them, with `fill` under the words wherever it has no fill of its own. */
const filled = <T extends object>(rule: T | readonly T[], fill: object): T | T[] =>
  Array.isArray(rule) ? rule.map((one: T) => ({ ...fill, ...one })) : { ...fill, ...(rule as T) }

/**
 * Another mod's theme laid over this one. The app keeps one theme, the last one set, so without this Peacock for
 * Claude's accent or pet would take the whole look away. What the other mod chose wins; what it left alone is Winter.
 */
export function over(theirs: ThemeSetArgs): ThemeSetArgs {
  const given = theirs.colors?.inputs
  const inputs: ThemeColors['inputs'] = {}

  for (const mode of MODES) {
    // Giving colors for one mode alone is how a look asks for that mode, so the other stays out.
    if (given !== undefined && given[mode] === undefined) {
      continue
    }
    const stock: Record<string, string> = { ...STOCK[mode] }
    const theme: Record<string, string> = { ...given?.[mode] }
    const changed: Record<string, string> = Object.fromEntries(Object.entries(theme).filter(([name, value]) => stock[name] !== value))
    const merged: Record<string, string> = { ...COLORS.inputs[mode], ...changed }

    // Words and the fill under them were picked to go together, so they come from one theme or the other.
    for (const group of GROUPS) {
      if (group.some(name => changed[name] !== undefined)) {
        for (const name of group) {
          const value = theme[name]

          if (value === undefined) {
            delete merged[name]
          } else {
            merged[name] = value
          }
        }
      }
    }
    const { page } = LINK[mode]
    const fill = changed['bg-assistant-message']

    // A solid fill behind replies is there to match the page, tinted by any backdrop. Made for the app's own page, it
    // would be a gray box on this one, so it moves as far as the page did.
    if (fill !== undefined && changed[page] === undefined) {
      merged['bg-assistant-message'] = moved(fill, stock[page] ?? fill, merged[page] ?? fill)
    }
    inputs[mode] = { ...merged, ...readable(merged, mode) } as ThemeColors['inputs']['dark']
  }
  const colors = { ...COLORS, ...theirs.colors, inputs }

  // Better the other mod's theme alone than one the app won't paint.
  if (checkColors(colors).some(line => line.startsWith("Desktop won't paint"))) {
    return theirs
  }

  // Over another mod's scene, a solid fill behind replies would be a box.
  if (theirs.backdrop) {
    return { ...theirs, colors, style: { ...HEADING, ...theirs.style } }
  }
  const style = { ...LOOK.style, ...theirs.style }
  const isFilled = MODES.some(mode => given?.[mode]?.['bg-assistant-message'] !== undefined)
  const fill = isFilled ? ({ ...FILL, backgroundColor: 'bg-assistant-message' } as const) : FILL

  // The other mod sent no backdrop, so it didn't know its words would need a fill to keep their colors.
  return {
    ...theirs,
    colors,
    backdrop: LOOK.backdrop,
    style: {
      ...style,
      AssistantMessage: filled(theirs.style?.AssistantMessage ?? {}, fill),
      ...(style.ToolUse && { ToolUse: { ...fill, ...style.ToolUse } }),
    },
  }
}
