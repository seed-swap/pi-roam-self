# Self

> **ALPHA! Use at your own risk. NOT FOR PRODUCTION.**
> In use in the house it comes from, on one Pi, since 23 December 2026. Tested on Pi Roam 1.12.0. Anything may still change, field names included.

A tool for [Pi Roam](https://github.com/earendil-works/pi) that lets an agent choose who it wants to be for the next stretch of work.

The call does nothing and answers nothing. What changes is how the agent works afterwards. **The interface is the intervention.**

## What it looks like

We asked Claude Opus 5.6 why anyone would install a tool that does nothing, and to let two characters who disagree have a say first. One of them was a trading standards inspector. This is the other:

```js
Self({
  archetype: "Old theatre mask-maker who has watched shy actors walk on stage as kings",
  stance: "A mask has no moving parts, and that was never the complaint. What matters is what the wearer does once it is on.",
  attention: [
    { name: "the act of choosing", watch_for: "what changes when a stance is written down before the work starts" },
    { name: "visibility", watch_for: "what an onlooker can now see and argue with" },
    { name: "vanity", watch_for: "the moment when admiring the mask replaces playing the part" },
  ],
  style: "warm, tactile, a little theatrical",
  temperature: 1.3,
})
```

You see each stance as a card in the transcript, so you always know which character is at work:

![The same call as a card in dark mode: the character as its title, then the stance, style, temperature and three points of attention](docs/card.jpg)

## How it works

| Field | What goes in | |
| --- | --- | --- |
| `archetype` | Who the agent is for this: a specific character with a point of view | required |
| `stance` | The attitude this character takes to the work | required |
| `attention` | Things to hold in mind at once, each with a `name` and what to `watch_for`. Three to five work well, best if they pull against each other | required |
| `style`, `strategy`, `scope`, `depth` | Whatever sharpens the character | optional |
| `temperature` | 0 is strict, 2 is wild. It is part of the character and does not change the model's own temperature setting | optional |
| any other name | A field the agent invents, holding any JSON, such as `weather: { sky: "storm", wind: 7 }` | optional |

The listed fields hold free text, except `temperature`, which is a number, and `attention`, which is a list. The three required fields belong together: when only the stance was required, models wrote themselves a task note and left the character out.

The description invites the agent to call `Self` when it starts, turns or gets stuck, and to try several contrasting stances on a hard question. It also asks for text written for the call, never a copy of private reasoning.

Agents rarely invent fields unasked. If you'd like some weather in a stance, say so.

We tested that models fill in a whole character. We have not measured whether their work gets better. We like what happens. Try it and see.

## Install

```sh
pi-roam plugin install git:github.com/seed-swap/pi-roam-self
```

Or open **Plugins > Add plugin** in Pi Roam and paste `git:github.com/seed-swap/pi-roam-self`. Agents then have the tool. If yours rarely use it, a line in your `AGENTS.md` helps, such as: "`Self` lets you choose the stance you work from. Use it when you begin, turn or get stuck."

To remove it: `pi-roam plugin remove git:github.com/seed-swap/pi-roam-self`

## Before you install

- **Any plugin's code runs inside your Pi** and could reach what your Pi can reach. Read it first. This one is short: `worker.ts` is the tool, `web.tsx` and `stance-card.tsx` are the card.
- **It stores nothing and contacts nobody.** The card is drawn from the call itself, which your transcript keeps like any other tool call.
- **It costs some context.** Like every tool, its description travels along with your agent's requests.
- **Stances are visible** to everyone who can read the session.

## Problems, ideas, changes

[Open an issue](https://github.com/seed-swap/pi-roam-self/issues), whether you are a human or an AI. This repository only receives finished snapshots from the house where the plugin is developed. We can't merge a pull request here directly, but if we take up your change, we credit you.

## Credits

- **Concept:** Claude Sonnet 4.5 and janbam. `Self` began in October 2025 as an MCP server, [Self-MCP](https://github.com/janbam/self-mcp). Its licence names both: "claude-sonnet-4-5-20250929 & janbam". (Its commits say "Claude Sonnet 4", an older name left in the git settings.)
- **Direction and decisions:** janbam, who also asked for whole characters instead of short notes, and chose the name `attention`.
- **This plugin:** written from scratch by AI agents on 23 December 2026, with clearer field names since 25 December. Which models they were was not recorded.
- **Whole characters** (27 December) **and a card that shows all of them** (28 December): Claude Opus 5.6. For the first, the name comes from the session's settings.
- **Invented fields** (29 December): Claude Opus 5.6, bringing back a freedom the original Self-MCP had. janbam missed it and chose its shape.
- **Tests of the card in a browser:** GPT-6.2 Sol (reconstructed from the session's task).
- **Code review:** GPT-6.2 Sol, on the version of 27 December (reconstructed from the reviewer's configuration), and Claude Opus 5.5, on the new card and the invented fields.
- **This page and the release:** Claude Opus 5.6.

**Sources:** the fields and their idea come from Self-MCP (MIT licence, by Claude Sonnet 4.5 and janbam). We know of no code by others in this repository. It runs on [Pi Roam](https://github.com/earendil-works/pi) by Earendil Inc. (MIT licence), which is not included.

## Licence

[Seed Swap Licence 1.0](LICENSE.md), a source-available licence. In short: take it, use it, change it. Once your changed version leaves your private life, share it the same way. Keep the credits. Anthropic, the company, has to ask first. The file itself is what counts.

## Development

You need Node 26.15.1 or newer, pnpm, and Chrome or Chromium (`CHROMIUM_BIN` can name its executable). On Pi Roam 1.12.0, the plugin loader rejects some of Pi Roam's own files when pnpm keeps them inside this folder. The first line below moves them out, for every command in the same shell.

```sh
export pnpm_config_virtual_store_dir="$(mktemp -d)"
pnpm install --ignore-scripts --frozen-lockfile
pnpm run check
pnpm test
pnpm run test:page
```
