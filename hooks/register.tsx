import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Frame, Mood } from '../types'

const TOOL = 'mcp__moodling__set_mood'
const MOODS: readonly Mood[] = ['neutral', 'happy', 'focused', 'troubled']
const TICK_MS = 300
const BLINK_EVERY = 13 // ticks, about every 4 seconds
const WIDTH = 13 // columns the character takes
const HEIGHT = 7 // rows, the hop's blank row included

const INSTRUCTION =
  'At the end of every reply to the user, call the set_mood tool once with the mood that best ' +
  'matches how you honestly feel about this turn: neutral, happy, focused or troubled. ' +
  'Do not mention the call in your reply.'

// Change the tag when Mood changes: it declines what an earlier version stored.
const mood = atom({ plugin: 'moodling', key: 'mood' } as const, 'neutral', {
  shape: 'mood-1',
})
const isShown = atom({ plugin: 'moodling', key: 'isShown' } as const, true)
const frame = atom({ plugin: 'moodling', key: 'frame' } as const, {
  isLifted: false,
  isBlinking: false,
})

type Look = { eyes: string; mouth: string; color: string; hasSweat?: true }

const LOOKS: Record<Mood, Look> = {
  neutral: { eyes: '██ ███ ██', mouth: '███▄▄▄███', color: '#A9A6FF' },
  happy: { eyes: '██▄███▄██', mouth: '███   ███', color: '#FFD166' },
  focused: { eyes: '██▀███▀██', mouth: '███▄▄▄███', color: '#6FCF97' },
  troubled: { eyes: '█▀ ███ ▀█', mouth: '████ ████', color: '#7CB8FF', hasSweat: true },
}
const SHUT_EYES = '██▄███▄██'

/** The character as text rows, seven tall: a blank row above it, or below it while lifted. */
function draw(look: Look, { isLifted, isBlinking }: Frame): string[] {
  const sweat = look.hasSweat ? [' ▗', ' ▐'] : ['  ', '  ']
  const body = [
    ` ▄▄     ▄▄ ${sweat[0]}`,
    ` █████████ ${sweat[1]}`,
    ` ${isBlinking ? SHUT_EYES : look.eyes}   `,
    ` ${look.mouth}   `,
    ' ▀███████▀   ',
    '  ▀▀   ▀▀    ',
  ]
  return isLifted ? [...body, ''] : ['', ...body]
}

export const register: Register = on => {
  // Module variables start over at a reload; the drawing lives in `frame`.
  let isWorking = false
  let hopTicks = 0
  let tick = 0

  on('session.start', async ($, e, next) => {
    await $.tool.register({
      name: 'set_mood',
      description:
        "Show how you feel right now on the user's mood character. Call it once at the end of every reply.",
      inputSchema: {
        type: 'object',
        properties: { mood: { type: 'string', enum: MOODS } },
        required: ['mood'],
        additionalProperties: false,
      },
      isDeferred: false,
      isReadOnly: true,
      title: 'Mood',
    })
    await $.command.register({ name: 'mood', description: 'Show or hide the Claude mood character' })
    $.clock.every(TICK_MS, async () => {
      tick += 1
      hopTicks = Math.max(0, hopTicks - 1)
      const wanted: Frame = {
        isLifted: isWorking ? tick % 2 === 1 : hopTicks > 0,
        isBlinking: !isWorking && tick % BLINK_EVERY === 0,
      }
      const shown = await read($, frame)
      if (shown.isLifted !== wanted.isLifted || shown.isBlinking !== wanted.isBlinking) {
        await update($, frame, () => wanted)
      }
    })

    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const { sections } = await next(e)

    return {
      sections: [...sections, { id: 'moodling:instruction', text: INSTRUCTION, scope: 'session' }],
    }
  })

  // Answered at tool.call, ahead of the permission check: a harmless tool the user is never asked about.
  on('tool.call', { tool: TOOL }, async ($, e) => {
    const picked = (e as { mood?: unknown }).mood
    if (!MOODS.includes(picked as Mood)) {
      return { deny: `mood must be one of: ${MOODS.join(', ')}` }
    }
    await update($, mood, () => picked as Mood)
    hopTicks = 2

    return { result: 'ok' }
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'set_mood failed' }))

  on('turn.start', ($, e, next) => {
    if (e.agentId === undefined) isWorking = true

    return next(e)
  })

  on('turn.complete', ($, e, next) => {
    if (e.agentId === undefined) isWorking = false

    return next(e)
  })

  on('command.run', { command: 'mood' }, async $ => {
    const wasShown = await read($, isShown)
    await update($, isShown, () => !wasShown)

    return { text: wasShown ? 'Mood character hidden.' : 'Mood character shown.' }
  })

  // A zero-width cell takes no room beside the prompt; the character floats up from it
  // into the corner above the prompt's right end.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const { floatRows, floatColumns } = e.props
    if (!(await read($, isShown)) || floatRows < HEIGHT || floatColumns < WIDTH) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const look = LOOKS[await read($, mood)]
    const rows = draw(look, await read($, frame))

    return (
      <Box width={0}>
        <Box position="absolute" anchor="above" right={0} flexDirection="column">
          {rows.map(row => (
            <Text color={look.color}>{row || ' '}</Text>
          ))}
        </Box>
      </Box>
    )
  })
}
