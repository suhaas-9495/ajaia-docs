# Architecture note

## Product slice

The app makes the document lifecycle easy to evaluate in one session: create or import a document, format and rename it, save it, then switch demo identity to inspect shared access. The compact Node HTTP server uses built-in modules; the browser UI is plain HTML, CSS, and JavaScript. This keeps setup reproducible and dependencies free.

## Boundaries and data flow

- `server.js` owns persistence, input validation, import conversion, sanitization, and permission checks. It is the authority for every document API request.
- `data/store.json` holds users, documents, HTML content, owner IDs, roles, and timestamps. Writes use a temporary file and rename so a process interruption does not leave a partially written store.
- `app.js` renders workspace/editor states and calls the API. The editor uses browser editing commands and debounced saves; a save failure remains visible and can be retried with the next edit.
- `styles.css` and `index.html` provide the responsive workspace and document editor surfaces.

## Permission model

`OWNER` can read, edit, share, revoke access, and delete. `EDITOR` can read and edit. `VIEWER` can read only. Unknown identities receive no access. The same `access()` function is used on API routes, and role behavior has automated tests. The UI communicates role state but is not a security boundary.

## Import safety

Plain text is HTML escaped before paragraph markup is created. Markdown is rendered by a small allowlisted converter that escapes source text and only emits HTTP(S) links. Saved HTML is also cleaned server-side: scripts, embedded active content, event attributes, and JavaScript links are stripped. Content is size limited.

## Tradeoffs

- No dependency installation or external database makes the reviewer path quick. JSON storage is suitable for this single-process exercise, not concurrent multi-instance production traffic.
- Mock identity keeps sharing demonstration frictionless. A real product needs authentication, secure sessions, and verified invitations.
- No CRDT or WebSocket layer: the timebox favors a complete single-user/editor lifecycle over a fragile real-time claim. Concurrent saves are last-write-wins.
- Import is limited to `.txt` and `.md`, where behavior can be explicit and safe.

## Next steps

First move persistence to Postgres and introduce authenticated sessions with authorization integration tests. Then add optimistic version checks to prevent silent concurrent overwrites, followed by version history and comments. Deploy on a Node host with persistent managed storage.
