# Agent Instructions

This project has a canonical state document that must be read before any work:

`/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/creeper-website-project-state.md`

Required workflow for every task in `/Users/hinaw/website`:

1. Read the canonical state document before inspecting or editing project files.
2. Follow its design, functionality, performance, deployment, git, and verification rules.
3. Check `git status -sb` before edits. The local worktree may contain unrelated dirty files; never run destructive cleanup or broad staging.
4. Do not remove existing homepage components unless the user explicitly asks.
5. Preserve the hero/footer Guizang dot effect, its autoplay, and its visual intensity.
6. Keep Guizang/dot backgrounds only in the first and last homepage modules unless the user explicitly changes that rule.
7. Keep `/docs` as the document entry in the header and fullscreen menu.
8. Keep the docs page scrollable and preserve its sidebar behavior.
9. Keep the color system aligned with warm paper, editorial ink, IKB, butter ochre, dusty blue, and the guide font stacks.
10. For performance work, prefer invisible main-thread reductions over visual simplification.
11. For formal production changes, deploy the Dockerized `website` service on host port `3000`; do not stop at a temporary local port.
12. Run the documented verification commands before claiming completion.
13. If project behavior, deployment state, design rules, or known risks change, update the canonical state document in the same task.
