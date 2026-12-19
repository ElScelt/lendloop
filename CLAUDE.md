@AGENTS.md

# Claude Code notes

- The rules above are shared with other coding agents. Area rules load from `.claude/rules/`
  when you work in those folders.
- Use plan mode for any new feature. Keep the plan short and wait for Edgar's OK.
- When a slice is done, run `npm run check` and show the output, then review your own diff
  with fresh eyes (or `/code-review`) for permission gaps and leaked data before committing.
- Edgar will present this code in an interview. If a piece of code would be hard to explain in
  two sentences, simplify it or add a short comment that explains why it is like this.
- When Edgar corrects you twice on the same thing, suggest a one-line addition to AGENTS.md.
