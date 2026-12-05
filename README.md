# moodling

A little block-art mochi that sits beside your Claude Code session and shows how Claude feels after each reply.

[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=claude&logoColor=white)](https://code.claude.com/docs/en/discover-plugins)
![version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fseung-gu%2Fmoodling%2Fmain%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=FFD166)
[![license](https://img.shields.io/github/license/seung-gu/moodling)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![last commit](https://img.shields.io/github/last-commit/seung-gu/moodling)

![A yellow mochi above the prompt after Claude answers happily](assets/screenshot.png)

![The mochi in its four moods: neutral, happy, focused and troubled](assets/moods.png)

At the end of every reply Claude picks one of four moods for itself. The character changes its face and color to match, blinks now and then while idle, and hops while Claude is working. Each session has its own character.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install moodling --marketplace seung-gu/moodling
```

Answer `y` to add the marketplace, then pick a scope (user scope makes it show up in every project).

From a shell:

```
claude plugin install moodling --marketplace seung-gu/moodling
```

Nothing else to set up: no settings to edit, no server to run.

## Use

- The character floats in the corner above the right end of the prompt, in the fullscreen layout (`/tui` switches to it). Where there is no room above the prompt it waits until there is.
- `/mood` shows or hides the character.

## Moods

Claude is asked to pick the mood that best matches how it honestly feels about the turn. The mod never guesses on its own.

| Mood | Color | Face |
|---|---|---|
| `neutral` | lavender `#A9A6FF` | dot eyes, small mouth |
| `happy` | yellow `#FFD166` | dot eyes, `ᴗ` smile |
| `focused` | green `#6FCF97` | narrowed eyes, flat mouth |
| `troubled` | blue `#7CB8FF` | slanted eyes, `^` mouth, a sweat drop |

Every mood has pink cheeks. A new session starts as `neutral`.

## Requirements

- Claude Code in the fullscreen layout. Checked on 2.1.337.
- Room above the prompt: 13 columns by 7 rows.
- A terminal that shows 24-bit color. Checked in macOS Terminal.

## Update

```
claude plugin marketplace update moodling
claude plugin update moodling@moodling
```

Restart Claude Code afterwards.

## Uninstall

```
claude plugin uninstall moodling@moodling
```

To remove the marketplace as well: `claude plugin marketplace remove moodling`.

## Privacy

- No network access.
- Nothing written to disk. The mood lives only as long as the session.
- The `set_mood` tool changes nothing but the character, and runs without a permission prompt.
- The cost is one short line in the system prompt and one small tool call per reply.

## Troubleshooting

| What you see | What to check |
|---|---|
| No character | Switch to the fullscreen layout with `/tui`. |
| No character in a small window | It needs 13 columns by 7 rows above the prompt. Make the window larger. |
| No character, the layout and size are fine | You may have hidden it. Type `/mood`. |
| You run `--plugin-dir` with moodling installed | Both copies load. Disable the installed one first: `claude plugin disable moodling@moodling`. |

## How it works

moodling is a Claude Code mod. It adds a `set_mood` tool and one line to the system prompt asking Claude to call it at the end of every reply with `neutral`, `happy`, `focused` or `troubled`. Claude chooses the mood; the mod only draws it.

The mochi's outline sits on terminal cell boundaries and is painted with background color, so it has no seams even in terminals that draw block characters smaller than their cell, such as macOS Terminal.

## Development

```
git clone https://github.com/seung-gu/moodling
cd moodling
claude plugin disable moodling@moodling   # if it is installed
claude --plugin-dir .
```

Edits reload at the end of each turn. Before sending a change:

```
claude plugin validate .
claude plugin test .
```

## License

[MIT](LICENSE)
