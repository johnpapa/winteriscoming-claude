# Winter is Coming for Claude

The [Winter is Coming theme for VS Code](https://github.com/johnpapa/vscode-winteriscoming), for the Code tab of the Claude desktop app and for Claude Code in the terminal. The desktop app follows its own mode: Dark Blue in dark mode, Light in light mode. In the terminal, [you pick one](#in-the-terminal).

| Dark | Light |
|---|---|
| ![Dark Blue in the Claude app](images/dark.png) | ![Light in the Claude app](images/light.png) |

The windows and sidebars are screenshots of the theme. The chats are older screenshots, recolored to match. The cat and the status band come from [Peacock for Claude](https://github.com/johnpapa/peacock-claude).

## Install

You need Claude Code 2.1.333 or later, and the Claude desktop app if you want the theme there. In a terminal, type:

```bash
claude plugin install winter-is-coming --marketplace johnpapa/winteriscoming-claude
```

**About the warning:** Claude may warn that a hook could approve or rewrite every tool call, because it couldn't check what the hook does. This theme has no such hook. It only sets colors, and [`plugin/hooks/register.ts`](plugin/hooks/register.ts) is short enough to read.

New sessions in the Code tab start with the theme, after your first message. To remove it from both places:

```bash
claude plugin disable winter-is-coming@winteriscoming-claude
```

## In the terminal

*New in the release after 0.1.0.* The terminal has its own theme list, and this adds two themes to it. In Claude Code, type:

```
/theme
```

Then pick **Winter is Coming (Dark Blue)** or **Winter is Coming (Light)**, whichever suits your terminal's background.

| Dark | Light |
|---|---|
| ![Dark Blue in the terminal](images/terminal-dark.png) | ![Light in the terminal](images/terminal-light.png) |

It colors your messages, hints, borders, permission prompts, status words and the lines behind changed code. Your terminal app sets the rest: the background, the plain text and the code in replies. To match the VS Code theme, set your terminal's background to `#011627` and its text to `#d6deeb`.

Use a terminal with full color. One with only 256 colors rounds the shades, and some words get harder to read.

Picking one doesn't change the desktop app. Before you turn the plugin off, pick another theme in `/theme`, or Claude Code goes back to its dark one.

## What it colors in the desktop app

The page, sidebar, panels, menus, text, links, buttons, badges and changed lines. Words are at least 4.5:1 on the page and panels.

- **Code blocks** are close to VS Code, not the same. The app colors code with five colors, and the VS Code theme has dozens.
- **The sidebar** is a shade darker than the page. The app works it out from the page color, and in split view it keeps its own gray.
- **Permission prompts** keep the app's look.

## With Peacock for Claude

Use it alone or with [Peacock for Claude](https://github.com/johnpapa/peacock-claude). Peacock's choices win, and everything else is Winter. Links in a Peacock color may be a little lighter or darker than the color you chose, so you can read them. With a pet or backdrop from Peacock for Claude on, headings take the main text color, because the app drops a heading's color over a scene.

After you turn either one on or off, start a new session.

## Change it

The desktop app's colors are in `plugin/hooks/look.ts`, and the terminal's are in `plugin/themes/`. Only what people install goes in `plugin/`, because Claude's plugin directory checks every file there. Before you push, run all three. Every pull request runs them too.

```bash
claude plugin validate ./plugin --strict
```

```bash
cp -R tests plugin/ && claude plugin test ./plugin
```

```bash
node --test tests/terminal.mjs
```

For a release, raise `version` in `plugin/.claude-plugin/plugin.json` and `ref` in `.claude-plugin/marketplace.json` together, and give the release that tag. People install the release, not `main`.

The first release after 0.1.0 also changes `source` in `marketplace.json`, because the plugin moved to `plugin/`. Until then, leave it as it is. Then take "New in the release after 0.1.0" out of this page:

```json
{ "source": "git-subdir", "url": "johnpapa/winteriscoming-claude", "path": "plugin", "ref": "vX.Y.Z" }
```

## Privacy

The theme collects nothing, saves nothing, sends nothing, and reads no files or keys.

## License

[MIT](LICENSE), except the files in [THIRD-PARTY-NOTICES.md](plugin/THIRD-PARTY-NOTICES.md).
