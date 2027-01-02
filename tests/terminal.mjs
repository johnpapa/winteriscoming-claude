// Checks the terminal themes. Node runs it, because `claude plugin test` cannot open a .json file.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { contrast } from '../plugin/hooks/look.ts'

const open = name => JSON.parse(readFileSync(new URL(`../plugin/themes/${name}.json`, import.meta.url), 'utf8'))
const dark = open('dark-blue')
const light = open('light')

// The terminal's page is the person's own, so words have to read on the usual ones: black, Winter's navy, VS Code's gray
// and One Dark in dark mode; white, Winter's icy page and Solarized's cream in light mode.
// `code` is what Claude Code writes added lines in. A theme can't set it, so the fills have to suit it.
const THEMES = [
  { name: 'dark', code: ['#66d9ef', '#78e178', '#a6e22e', '#afaa91', '#e6db74', '#f8f8f2', '#fd971f', '#ff7daa'], base: dark.base, colors: dark.overrides, pages: ['#000000', '#011627', '#1e1e1e', '#282c34'] },
  { name: 'light', code: ['#00729e', '#146e2d', '#182d91', '#333333', '#656765', '#725da3', '#a71d5d'], base: light.base, colors: light.overrides, pages: ['#ffffff', '#f4f8fc', '#fdf6e3'] },
]

const AGENTS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'].map(color => `${color}_FOR_SUBAGENTS_ONLY`)
const WORDS = [
  ...['text', 'inactive', 'claude', 'suggestion', 'permission', 'remember', 'success', 'error', 'warning', 'merged', 'planMode', 'autoAccept'],
  ...['bashBorder', 'ide', 'fastMode', 'effortUltra', 'rate_limit_fill', 'briefLabelYou', 'briefLabelClaude', ...AGENTS],
]
const LINES = ['subtle', 'promptBorder']
const SHIMMERS = ['claude', 'warning', 'permission', 'promptBorder', 'inactive', 'fastMode'].map(name => `${name}Shimmer`)
const PANELS = ['userMessageBackground', 'userMessageBackgroundHover', 'bashMessageBackgroundColor', 'memoryBackgroundColor', 'composerSidebarBackground']
const DIFFS = ['diffAdded', 'diffRemoved', 'diffAddedDimmed', 'diffRemovedDimmed', 'diffAddedWord', 'diffRemovedWord']
const FILLS = [...PANELS, ...DIFFS, 'selectionBg', 'rate_limit_empty']

/** Each pair of `words` on `grounds` under `least`, so a failure names the colors to fix. */
const under = (least, words, grounds) =>
  words.flatMap(word => grounds.filter(ground => !(contrast(word, ground) >= least)).map(ground => `${word} on ${ground}`))

test('each theme starts from its own mode and sets every color, with no misspelled name', () => {
  // Claude Code skips a name or color it doesn't know without a word, so a typo would only show as the wrong color.
  const names = [...WORDS, ...LINES, ...SHIMMERS, ...FILLS, 'inverseText'].sort()

  for (const { name, base, colors } of THEMES) {
    assert.equal(base, name)
    assert.deepEqual(Object.keys(colors).sort(), names)
    assert.deepEqual(Object.values(colors).filter(color => !/^#[0-9a-f]{6}$/.test(color)), [])
  }
})

test('words in the terminal can be read on the usual pages, and lines can be seen', () => {
  for (const { colors, pages } of THEMES) {
    assert.deepEqual(under(4.5, WORDS.map(name => colors[name] ?? ''), pages), [])
    assert.deepEqual(under(3, LINES.map(name => colors[name] ?? ''), pages), [])
  }
})

test('words in the terminal can be read on the fills they sit on', () => {
  for (const { colors, code } of THEMES) {
    const pick = names => names.map(name => colors[name] ?? '')
    assert.deepEqual(under(4.5, pick(['text']), pick(FILLS)), [])
    assert.deepEqual(under(4.5, pick(WORDS), pick([...PANELS, 'selectionBg'])), [])
    assert.deepEqual(under(4.5, code, pick(['diffAdded', 'diffAddedWord'])), [])
    // Badges: words in inverseText on a solid color.
    assert.deepEqual(under(4.5, pick(['inverseText']), pick(WORDS.filter(name => name !== 'text' && name !== 'inactive'))), [])
  }
})
