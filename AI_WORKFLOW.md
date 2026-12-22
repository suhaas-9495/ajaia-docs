# AI workflow note

## Tools used

OpenAI Codex was used to help interpret the assignment, structure the implementation, and draft code and documentation. The supplied assignment text also contained a Gemini-generated implementation proposal; I treated it as reference material and reviewed its assumptions rather than copying it wholesale.

## Where AI helped

AI assistance accelerated the first pass on the API shape, role matrix, import behavior, responsive UI structure, and the reviewer-facing documentation. That left more attention for checking whether the actual app behavior matched the claims.

## What I changed or rejected

The pasted proposal assumed a Prisma/SQLite Next.js stack, install-time scaffolding, and tests that were described as already run. I chose a dependency-free Node implementation because this workspace had no project to extend and a simple launch path improves reviewability. I did not claim an external database or OAuth. I added server-side role checks and import sanitization, and documented the mock-auth and single-process storage limitations. I also did not claim a deployment or walkthrough recording that had not happened.

## Verification

The project includes automated checks for Markdown conversion, dangerous HTML cleanup, and owner/editor/viewer/stranger access. Run them with `npm test`. Review the README for exact supported file types, demo identities, and deployment requirements. Before submission, manually exercise create → format → refresh → import → share → switch identity → viewer read-only, then record the required walkthrough and add its URL.
