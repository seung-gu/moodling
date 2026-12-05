import { expect, test } from 'claude-code/testing'

const TOOL = 'mcp__moodling__set_mood'
const CORNER = {
  plugin: 'moodling',
  component: 'BesidePrompt',
  props: { maxColumns: 40, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const
const MOOD_COMMAND = {
  command: 'mood',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: true, columns: 160 },
} as const

test('the corner shows the mood Claude picked, on every surface that has one', async $ => {
  await $.tool.call({ tool: TOOL, mood: 'happy' })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...CORNER, surface })
    // happy's open mouth
    expect(await ui.find({ type: 'Text', text: /███   ███/ })).toBeDefined()
    await ui.unmount()
  }
})

test('a mood outside the four is refused and the corner keeps its mood', async $ => {
  const answer = await $.tool.call({ tool: TOOL, mood: 'angry' })
  expect(JSON.stringify(answer)).toContain('mood must be one of')

  const ui = await $.ui.mount({ ...CORNER, surface: 'terminal' })
  // neutral's closed mouth
  expect(await ui.find({ type: 'Text', text: /███▄▄▄███/ })).toBeDefined()
  await ui.unmount()
})

test('/mood hides the character and shows it again', async $ => {
  await $.command.run(MOOD_COMMAND)
  let ui = await $.ui.mount({ ...CORNER, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /█████████/ })).toBeUndefined()
  await ui.unmount()

  await $.command.run(MOOD_COMMAND)
  ui = await $.ui.mount({ ...CORNER, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /█████████/ })).toBeDefined()
  await ui.unmount()
})

test('no room above the prompt: the character waits', async $ => {
  const ui = await $.ui.mount({ ...CORNER, surface: 'terminal', props: { ...CORNER.props, floatRows: 3 } })
  expect(await ui.find({ type: 'Text', text: /█████████/ })).toBeUndefined()
  await ui.unmount()
})

test('the system prompt asks for a mood at the end of every reply', async ($, on) => {
  on('prompt.compose', () => ({ sections: [{ id: 'intro', text: 'You are Claude.', scope: 'shared' }] }))

  const { sections } = await $.prompt.compose({
    model: 'm', promptModel: 'm', surfaces: ['terminal'], tools: [], outputStyle: null, traits: [],
  })
  const ours = sections.find(section => section.id === 'moodling:instruction')
  expect(ours?.scope).toBe('session')
  expect(ours?.text).toContain('set_mood')
})
