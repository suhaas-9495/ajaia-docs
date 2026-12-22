# Ajaia Docs

A focused collaborative writing slice for the Ajaia AI-Native Full Stack Developer assignment. It covers document creation, editing, import, persistence, account switching, and owner/editor/viewer access in a small dependency-free Node application.

## Run locally

Requires Node.js 20 or newer. No package install is needed.

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). Use `npm run dev` to restart the server when files change, and `npm test` to run the automated checks.

The server creates `data/store.json` on first run. Set `DATA_DIR` to choose another persistent directory. To reset the sample workspace, stop the server and remove that data file.

## Demo accounts

The profile menu switches between seeded accounts without credentials:

| Name | Email | Starting access |
|---|---|---|
| Alice Chen | `alice@ajaia.test` | Owner of Q1 Product Roadmap |
| Bob Patel | `bob@ajaia.test` | Editor on Q1 Product Roadmap |
| Carol Rivera | `carol@ajaia.test` | Available to share with |

Alice can share a document by selecting an email and Editor or Viewer. Test the read-only path by sharing with Carol as Viewer and switching accounts. Demo identity is intentionally simulated; it is not authentication for real users.

## Features

- Create, rename, edit, reopen, and delete documents. Text saves automatically after a short pause, with a visible save state.
- Format text with bold, italic, underline, headings, bulleted/numbered lists, quotes, and links.
- Import `.txt` and `.md` files up to 1 MB as editable documents. Markdown import supports headings, lists, quotes, links, bold, italic, and inline code.
- Owner, editor, and viewer roles. The server checks access on reads and writes; only owners can share or delete.
- Owned and shared document views, search, responsive layout, and word count.
- JSON persistence survives refresh and server restart on a persistent local disk.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for component boundaries, data flow, security choices, and deployment limits. See [AI_WORKFLOW.md](AI_WORKFLOW.md) for the workflow note requested in the assignment.

## Deployment

`render.yaml` configures a free Render web service using `npm install` and `npm start`. The live demo is [https://ajaia-docs-sb8u.onrender.com](https://ajaia-docs-sb8u.onrender.com). Render requires this source to be in a GitHub, GitLab, or Bitbucket repository. The free service has an ephemeral filesystem: documents persist across refreshes while the instance is running, but may be lost after restart, spin-down, or redeploy. Render persistent disks require a paid service, so this submission does not silently provision one. For dependable deployed persistence, use managed Postgres and update the storage adapter before presenting the URL as production-like.

## Known limits

- The demo account selector is public mock identity, not access security against a malicious user who can choose another account.
- Saves are last-write-wins; there is no simultaneous editing protocol or conflict resolution.
- Local JSON storage targets a single server process and is not a multi-instance database.
- Markdown import is intentionally small; DOCX/PDF and embedded images are not supported.
- The walkthrough video URL is pending recording; see `walkthrough-url.txt`.
