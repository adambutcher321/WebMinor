@AGENTS.md

## Graphify: check the map before reading code

One map covers this live site's `src/`. It is stored in the main checkout's `graphify-out/`, outside this worktree.

Before any feature, refactor, or bug fix that spans files, run `gmap` first, then open only the files it points to. Skip it for one-file edits, copy changes and social media work. Run it alone, not joined to other commands, from any folder in this project:

```bash
gmap from "app/api/contact/route.ts"   # best: start from a known file or component
gmap "rate limit enquiry"              # no starting point: use words from file or function names
gmap affected "LeadCaptureForm()"      # what a change could break
gmap open                              # the interactive map
```

- `gmap` refreshes the map before every answer, so there is no separate update step. It re-reads changed files only and uses no AI tokens.
- Paths in results are relative to `.worktrees/scroll-world/src`. Confirm against the real file before editing.
- The ten demo sites under `app/demo/` often match plain questions first, so prefer `gmap from`.
- Stylesheets, fonts and `public/` are not in the map. Find those with a targeted search, not a full scan.
- In any other worktree or branch the map still shows the live site, so treat it as a guide only.
- Use `gmap`, not `graphify` directly. Never run `/graphify .` here without asking: it would replace the live-site map.
- `gmap` is a local helper script (`~/.local/bin/gmap`), not part of this repo. If it is missing, search normally.
