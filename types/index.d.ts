export type Mood = 'neutral' | 'happy' | 'focused' | 'troubled'

/** What the character looks like right now: lifted one row (a hop) and eyes shut (a blink). */
export type Frame = { isLifted: boolean; isBlinking: boolean }

declare module 'claude-code' {
  interface PluginState {
    'moodling': { mood: Shaped<Mood>; frame: Frame; isShown: boolean }
  }
}
