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

- Live product URL: https://ajaia-docs-sb8u.onrender.com (Render free web service; local JSON files may reset after restart/redeploy).
- Walkthrough URL: pending recording.

## Review flow

Start with `npm start`, then open `http://localhost:3000`. Alice owns the sample roadmap; Bob is an editor. Share a document with Carol as Viewer, switch to Carol, and confirm the read-only editor state.

## Status

Working in the local and live app: document create/edit/rename/delete, rich-text basics, automatic persistence while the server instance is running, text/Markdown import, ownership and sharing views, role-based server checks, and account switching for demonstration. The app does not implement real authentication, concurrent editing, or multi-instance storage. Next work: real sessions, Postgres, optimistic concurrency/version history, and deployment with persistent database storage.
