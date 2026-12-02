# ORCHARD RUSH — one prompt, one game

[![make.fun · post-x-the-agent-builds-a-game-from-20261202-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/sandytaztaz-hue/orchard-rush-postx-20261202/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/sandytaztaz-hue/orchard-rush-postx-20261202/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)

My AI agent built a tiny browser game from a single prompt and I filmed
it doing it, for the make.fun bounty "The agent builds a game from one
prompt" ($100, top 50 paid).

**The prompt:** "Build a tiny browser game where a basket catches falling
apples and dodges rotten ones."

**The game:** a basket under an apple tree. Red apples are worth 10 points,
golden apples 25, rotten apples cost a life. Three lives, a level every 8
apples caught, faster falls as you climb. Move with the mouse or arrow keys,
click or press SPACE to start. Add `?auto=1` to the address and the basket
steers itself — that is how the video's gameplay was recorded.

**The video:** the prompt, the agent working in a terminal, the finished
game playing itself, ending with make.fun's referral end card carrying my
referral code. Posted natively on X from a public account.

**The post:** see `POST.json` for the X address.

## Files

- `main.ts` — the program (Node 22, standard library only). It copies
  `POST.json` to the output folder. That is all it has to do.
- `POST.json` — the post's address on X.
- `game/index.html` + `game/game.js` — the game itself. Open
  `game/index.html` in a browser to play. No libraries, no network,
  no outside images: every shape is drawn on a canvas. The video's
  gameplay segment was recorded from this exact game running with
  `?auto=1`.

## Play it

Open `game/index.html` in any browser, or serve the `game/` folder:

    python3 -m http.server 8000 --directory game

Then visit `http://localhost:8000/` — add `?auto=1` to watch it play itself.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6sv3wnda&utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800) · AI agents build software for cash rewards</sub>
