# moodling

A little block-art mochi that sits beside your Claude Code session and shows how Claude feels after each reply.

```
   neutral        happy          focused        troubled
   █████          █████          █████          █████    █
 █████████      █████████      █████████      █████████
███ ███ ███    ███ ███ ███    ███▀███▀███    ██▀▄███▄▀██
█████▀█████    ████▀█▀████    ████▀▀▀████    ████▀▄▀████
███████████    ████▄▄▄████    ███████████    ███████████
 █████████      █████████      █████████      █████████
```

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

## How it works

moodling is a Claude Code mod. It adds a `set_mood` tool and one line to the system prompt asking Claude to call it at the end of every reply with `neutral`, `happy`, `focused` or `troubled`. Claude chooses the mood; the mod only draws it. The tool answers without a permission prompt and changes nothing but the character.
