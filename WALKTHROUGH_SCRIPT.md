# 4-minute walkthrough script

Keep the app open at `http://localhost:3000`. Record the screen and narrate in your own words; this is a guide, not something to read word for word.

## 0:00–0:30 — Set the scene

“This is Ajaia Docs, a small team writing workspace. I focused on the document lifecycle and clear sharing behavior. The reviewer can explore the app locally with three seeded demo accounts.”

## 0:30–1:20 — Create and edit

Create a document, rename it, type a short paragraph, and demonstrate bold, italic, a heading, and a bulleted list. Pause for the saved indicator, refresh, and reopen the document.

“Formatting and content persist across refresh. Saves are debounced and the UI shows when a change is being saved.”

## 1:20–1:55 — Import

Use Import to select a small `.md` file. Show the imported heading and list in the editor. Mention that `.txt` is also supported, up to 1 MB.

## 1:55–2:45 — Share and verify access

Open Share, grant `carol@ajaia.test` Viewer access, switch the profile to Carol, open the shared document, and show that the editor is read-only. Switch back to Alice and show the owner controls.

“The API checks roles on reads and writes. The account switcher is mock identity for the assignment demo, not production authentication.”

## 2:45–3:25 — Engineering choices

Show `server.js` and `test/server.test.js`. Mention built-in Node modules, file-backed JSON persistence, input limits, import sanitization, and the three automated checks. State that local storage is single-process and simultaneous edits use last-write-wins.

## 3:25–4:00 — AI workflow and next steps

“Codex helped speed up the first implementation and docs. I reviewed the generated direction, chose a dependency-free local stack, added server-side checks and import sanitization, and ran the tests and an end-to-end API check. Next I’d replace demo identity with real sessions, move storage to Postgres, add conflict handling, then deploy.”
