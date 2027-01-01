import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { contrast, LOOK, over, problems } from '../hooks/look'
import { makeColors } from '../hooks/make-colors.js'

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('the app paints it: no text is under its limit', () => {
  expect(problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
})

test('a session starts in Dark Blue or Light, as the app is set', async ($, on) => {
  const sets: ThemeSetArgs[] = []
  on('theme.set', (_, e) => (sets.push(e), { value: { isDrawn: true, requestId: 'theme' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start(START)
  expect(sets.length).toBe(1)
  expect(sets[0]?.colors?.inputs.dark?.['gray-850']).toBe('#011627')
  expect(sets[0]?.colors?.inputs.light?.['gray-10']).toBe('#f4f8fc')
  expect(sets[0]?.overrideColorScheme).toBe(undefined)
})

test('a pet or backdrop from another mod keeps the Winter colors', () => {
  const both = over({ backdrop: { scene: 'cat' } })
  expect(both.colors).toEqual(LOOK.colors)
  expect(both.backdrop).toEqual({ scene: 'cat' })
})

test("another mod's accent wins and the page stays Winter", () => {
  const { theme } = makeColors({ label: 'Peacock', roles: { accent: { seed: '#e67e22', stops: { 450: '#e67e22' } } } })
  const dark = over({ colors: theme }).colors?.inputs.dark
  expect(dark?.['role-accent-fill']).toBe('#e67e22')
  expect(dark?.['gray-850']).toBe('#011627')
})

test("in light mode too, another mod's accent wins and the rest stays Winter", () => {
  const { theme } = makeColors({ label: 'Peacock', roles: { accent: { seed: '#e67e22', stops: { 450: '#e67e22' } } } })
  const light = over({ colors: theme }).colors?.inputs.light
  expect(light?.['role-accent-fill']).toBe('#e67e22')
  expect(light?.['gray-900']).toBe('#002339')
})

test('a look for one mode keeps to that mode', () => {
  const day = makeColors({ label: 'Day', only: 'light', roles: { accent: '#219fd5' } }).theme
  expect(over({ colors: day }).colors?.inputs.dark).toBe(undefined)
  expect(over({ overrideColorScheme: 'light' }).overrideColorScheme).toBe('light')
})

// Peacock's own 12 colors, as it pins them: the same color for fills and for links.
const PEACOCK = ['#d02a38', '#e8620c', '#a0622d', '#1f8a4c', '#0a7c74', '#0097b2', '#2f6fd0', '#6257e0', '#9a45cf', '#e0529c', '#808000', '#64748b']

test('links in every Peacock color can be read, and the buttons keep the exact color', () => {
  for (const color of PEACOCK) {
    const pins = { light: { roles: { accent: { seed: color, stops: { 450: color, 600: color } } } }, dark: { roles: { accent: { seed: color, stops: { 300: color, 450: color } } } } }
    const both = over({ colors: makeColors({ label: 'Peacock', ...pins }).theme }).colors?.inputs
    const { light = {}, dark = {} } = (both ?? {}) as Record<string, Record<string, string>>
    expect([color, both?.dark?.['gray-850']]).toEqual([color, '#011627'])
    expect([light['role-accent-fill'], dark['role-accent-fill']]).toEqual([color, color])
    expect(contrast(light['role-accent-600'] ?? '', light['gray-20'] ?? '')).toBeGreaterThan(4.49)
    expect(contrast(dark['role-accent-300'] ?? '', dark['gray-800'] ?? '')).toBeGreaterThan(4.49)
  }
})

test("a fill behind replies matches the Winter page, not the app's", () => {
  const { theme } = makeColors({ label: 'Peacock', roles: { accent: '#1f8a4c' } })
  const dark = { ...theme.inputs.dark, 'bg-assistant-message': '#151515' } as const
  expect(over({ colors: { ...theme, inputs: { ...theme.inputs, dark } } }).colors?.inputs.dark?.['bg-assistant-message']).toBe('#011627')
})

test('a page color from another mod replaces the Winter page', () => {
  const { theme } = makeColors({ label: 'Peacock', dark: { gray: { anchors: { 'surface-0': '#1a2013', 'text-primary': '#eef2e9' } } } })
  expect(over({ colors: theme }).colors?.inputs.dark?.['gray-900']).toBe('#1a2013')
})

test("a fill tinted by another mod's backdrop keeps its tint on the Winter page", () => {
  const { theme } = makeColors({ label: 'Peacock', roles: { accent: '#e8620c' } })
  const dark = { ...theme.inputs.dark, 'bg-assistant-message': '#201a15' } as const
  expect(over({ colors: { ...theme, inputs: { ...theme.inputs, dark } } }).colors?.inputs.dark?.['bg-assistant-message']).toBe('#0c1b27')
})

test("another mod's button or page color never takes the Winter look away", () => {
  const green = makeColors({ label: 'Green', dark: { roles: { success: { seed: '#1b5e20', stops: { 450: '#1b5e20' } } } } }).theme
  const page = makeColors({ label: 'Page', dark: { gray: { anchors: { 'surface-0': '#1a2013', 'text-primary': '#eef2e9' } } } }).theme
  const red = makeColors({ label: 'Red', dark: { roles: { danger: { seed: '#b3261e', stops: { 450: '#b3261e', 500: '#b3261e' } } } } }).theme
  for (const theme of [green, page, red]) {
    const both = over({ colors: theme }).colors?.inputs
    expect(both?.light?.['gray-10']).toBe('#f4f8fc')
    for (const role of ['accent', 'danger', 'success'] as const) {
      const dark = (both?.dark ?? {}) as Record<string, string>
      const given = theme.inputs.dark as Record<string, string>
      const pair = contrast(dark[`role-${role}-on`] ?? '', dark[`role-${role}-fill`] ?? '')
      expect(pair).toBeGreaterThan(Math.min(4.49, contrast(given[`role-${role}-on`] ?? '', given[`role-${role}-fill`] ?? '') - 0.01))
    }
  }
})

test("another mod's bubble keeps its own words, not Winter's", () => {
  const { theme } = makeColors({ label: 'Bubble', roles: { accent: '#219fd5' } })
  const light = { ...theme.inputs.light, 'bg-user-message': '#3a1d08' } as const
  const both = over({ colors: { ...theme, inputs: { ...theme.inputs, light } } }).colors?.inputs.light
  expect(both?.['bg-user-message']).toBe('#3a1d08')
  expect(both?.['text-user-message']).toBe(undefined)
})

test("the page color stands behind the chat for the sidebar, until another mod brings a backdrop", () => {
  const { theme } = makeColors({ label: 'Peacock', roles: { accent: '#1f8a4c' } })
  expect(LOOK.backdrop).toEqual({ color: 'surface-1' })
  expect(over({ colors: theme }).backdrop).toEqual({ color: 'surface-1' })
  expect(over({ colors: theme }).style?.AssistantMessage).toEqual({ backgroundColor: 'surface-1', padding: 0 })
  const cat = over({ colors: theme, backdrop: { scene: 'cat' } })
  expect(cat.backdrop).toEqual({ scene: 'cat' })
  expect(cat.style?.AssistantMessage).toBe(undefined)
})

test("another mod's colored words keep a fill under them, and its own fill wins", () => {
  const { theme } = makeColors({ label: 'Peacock', roles: { accent: '#1f8a4c' } })
  const tools = over({ colors: theme, style: { ToolUse: { color: 'text-user-message' }, AssistantMessage: { borderColor: '#1f8a4c' } } }).style
  expect(tools?.ToolUse).toEqual({ backgroundColor: 'surface-1', padding: 0, color: 'text-user-message' })
  expect(tools?.AssistantMessage).toEqual({ backgroundColor: 'surface-1', padding: 0, borderColor: '#1f8a4c' })
  const dark = { ...theme.inputs.dark, 'bg-assistant-message': '#201a15' } as const
  const own = over({ colors: { ...theme, inputs: { ...theme.inputs, dark } } }).style
  expect(own?.AssistantMessage).toEqual({ backgroundColor: 'bg-assistant-message', padding: 0 })
})

/** `a` and `b` mixed, with `share` of `b`. */
const blend = (a: string, b: string, share: number): string =>
  `#${[1, 3, 5].map(at => Math.round(parseInt(a.slice(at, at + 2), 16) * (1 - share) + parseInt(b.slice(at, at + 2), 16) * share).toString(16).padStart(2, '0')).join('')}`

test('words can be read on the page and on the sidebar, in both modes', () => {
  const { light = {}, dark = {} } = (LOOK.colors?.inputs ?? {}) as Record<string, Record<string, string>>
  const pick = (from: Record<string, string>, name: string): string => from[name] ?? 'missing'
  // The sidebar's colors are the app's own sum, read from its files: no theme can set them. Words are main, second and muted.
  const sides = [
    { on: [pick(light, 'gray-10'), blend(pick(light, 'gray-20'), pick(light, 'gray-10'), 0.5)], words: ['gray-900', 'gray-600', 'gray-400'].map(name => pick(light, name)) },
    { on: [pick(dark, 'gray-850'), blend(pick(dark, 'gray-850'), '#000000', 0.2)], words: ['gray-50', 'gray-200', 'gray-400'].map(name => pick(dark, name)) },
  ]

  for (const { on, words } of sides) {
    for (const word of words) {
      for (const ground of on) {
        expect(contrast(word, ground)).toBeGreaterThan(4.49)
      }
    }
  }
})
