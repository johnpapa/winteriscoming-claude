# Winter is Coming for Claude

The [Winter is Coming theme for VS Code](https://github.com/johnpapa/vscode-winteriscoming), for the Code tab of the Claude desktop app. It follows the app: Dark Blue in dark mode, Light in light mode.

| Dark | Light |
|---|---|
| ![Dark Blue in the Claude app](images/dark.png) | ![Light in the Claude app](images/light.png) |

These are screenshots of the app, recolored with the theme's colors. They also show Peacock for Claude's cat and status band.

## Install

It needs Claude Code 2.1.324 or later. In a terminal, type:

```bash
claude plugin marketplace add johnpapa/winteriscoming-claude
```

```bash
claude plugin install winter-is-coming@winteriscoming-claude
```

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

## License

[MIT](LICENSE)
