# Submission contents

- `index.html`, `styles.css`, `app.js`, `server.js`: source for the workspace, editor, API, and persistence layer.
- `package.json`: start, development, and test scripts.
- `test/server.test.js`: automated permission, sanitization, and import tests.
- `README.md`: setup, demo accounts, supported imports, and limitations.
- `ARCHITECTURE.md`: architecture and tradeoffs.
- `AI_WORKFLOW.md`: tools used, changes made, and verification plan.
- `walkthrough-url.txt`: placeholder awaiting a recorded walkthrough link.
- `WALKTHROUGH_SCRIPT.md`: suggested 4-minute demo outline.

## Product links

- Live product URL: not deployed. Deployment requires a Node host and persistent writable storage; no hosting account was connected in this workspace.
- Walkthrough URL: pending recording.

## Review flow

Start with `npm start`, then open `http://localhost:3000`. Alice owns the sample roadmap; Bob is an editor. Share a document with Carol as Viewer, switch to Carol, and confirm the read-only editor state.

## Status

Working in the local app: document create/edit/rename/delete, rich-text basics, automatic persistence, text/Markdown import, ownership and sharing views, role-based server checks, and account switching for demonstration. The app does not implement real authentication, concurrent editing, multi-instance storage, or a hosted deployment. Next work: real sessions, Postgres, optimistic concurrency/version history, and deployment with a persistent database.
