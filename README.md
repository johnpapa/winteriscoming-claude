# Winter is Coming for Claude

The [Winter is Coming theme for VS Code](https://github.com/johnpapa/vscode-winteriscoming), for the Code tab of the Claude desktop app. It follows the app: Dark Blue in dark mode, Light in light mode.

| Dark | Light |
|---|---|
| ![Dark Blue in the Claude app](images/dark.png) | ![Light in the Claude app](images/light.png) |

The windows and sidebars are screenshots of the theme. The chats are older screenshots, recolored to match. The cat and the status band come from [Peacock for Claude](https://github.com/johnpapa/peacock-claude).

## Install

You need the Claude desktop app and Claude Code 2.1.333 or later. In a terminal, type:

```bash
claude plugin install winter-is-coming --marketplace johnpapa/winteriscoming-claude
```

**About the warning:** Claude may warn that a hook could approve or rewrite every tool call, because it couldn't check what the hook does. This theme has no such hook. It only sets colors, and [`hooks/register.ts`](hooks/register.ts) is short enough to read.

New sessions in the Code tab start with the theme, after your first message. To go back to the app's own colors:

```bash
claude plugin disable winter-is-coming@winteriscoming-claude
```

## What it colors

The page, sidebar, panels, menus, text, links, buttons, badges and changed lines. Words are at least 4.5:1 on the page and panels.

- **Code blocks** are close to VS Code, not the same. The app colors code with five colors, and the VS Code theme has dozens.
- **The sidebar** is a shade darker than the page. The app works it out from the page color, and in split view it keeps its own gray.
- **Permission prompts** keep the app's look, and the terminal keeps its own colors.

## With Peacock for Claude

Use it alone or with [Peacock for Claude](https://github.com/johnpapa/peacock-claude). Peacock's choices win, and everything else is Winter. Links in a Peacock color may be a little lighter or darker than the color you chose, so you can read them. With a pet or backdrop from Peacock for Claude on, headings take the main text color, because the app drops a heading's color over a scene.

After you turn either one on or off, start a new session.

## Change it

The colors are in `hooks/look.ts`. Before you push, run both. Every pull request runs them too.

```bash
claude plugin validate . --strict
```

```bash
claude plugin test .
```

For a release, raise `version` in `.claude-plugin/plugin.json` and `ref` in `.claude-plugin/marketplace.json` together, and give the release that tag. People install the release, not `main`.

## License

[MIT](LICENSE)
