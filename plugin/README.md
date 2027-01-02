# Winter is Coming for Claude

The [Winter is Coming theme for VS Code](https://github.com/johnpapa/vscode-winteriscoming), for the Code tab of the Claude desktop app and for Claude Code in the terminal. The desktop app follows its own mode: Dark Blue in dark mode, Light in light mode.

In the desktop app, it colors the page, sidebar, panels, menus, text, links, buttons, badges and changed lines. Words are at least 4.5:1 on the page and panels. Permission prompts keep the app's look.

There is nothing to set up there. New sessions in the Code tab start with the theme, after your first message. To go back to the app's own colors, turn the plugin off and start a new session.

In the terminal, type `/theme` and pick **Winter is Coming (Dark Blue)** or **Winter is Coming (Light)**. Your terminal app keeps its own background and plain text. Before you turn the plugin off, pick another theme, or Claude Code goes back to its dark one.

See [pictures and details](https://github.com/johnpapa/winteriscoming-claude#readme).

## What it runs

Only color code, in `hooks/register.ts`. The terminal themes in `themes/` are lists of colors and run nothing. The code answers three events:

- **`session.start`:** sets the theme when a session starts.
- **`theme.set`:** when another mod sets a theme, keeps that mod's choices and fills in the rest with Winter.
- **`theme.clear`:** when another mod clears its theme, goes back to Winter.

It has no tool hook, so it never sees, approves or changes a tool call or a permission prompt.

`hooks/make-colors.js` is Anthropic's theme builder, copied unchanged. In that file, "token" means a design color, not a key, and the long strings are color palettes.

## Privacy

It collects nothing, saves nothing, sends nothing, and reads no files or keys.

## License

[MIT](LICENSE), except the files in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
