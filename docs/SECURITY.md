# Security

The rules the code must follow, and the list of endpoints anyone can call.
Update this file when a feature adds a new kind of data or a new way in.

## Current state
The API has no database and no authentication. It listens on 127.0.0.1 only (`server/src/index.ts`). It holds customer names and emails in memory, which is personal data.

## Anonymous endpoints
| Endpoint | Why it is anonymous |
|---|---|
| `GET /api/health` | Checks that the API is up. Returns no data. |
| `GET /api/customers` | The assignment has no sign-in (docs/PRD.md). Must be protected before any real data is stored. |
| `POST /api/customers` | Same reason. |
| `PUT /api/customers/:id` | Same reason. |

## Rules
- **Access:** every endpoint states who may call it. Queries filter by the current user inside the query.
  An id in a URL is never trusted alone.
- **Input:** every body, param and query string is parsed with a Zod schema with max lengths. JSON bodies are size-limited.
- **Injection:** queries use parameters only. Sort and column names come from an allowlist.
  No shell command, file path or outgoing URL is built from input.
- **XSS:** Angular escapes by default. Banned: `innerHTML` with user data, `bypassSecurityTrust*`, `eval`, `new Function`.
- **Secrets:** from environment variables, declared in `server/src/env.ts`. `.env` is ignored by Git.
  Nothing secret in the Angular bundle.
- **Logs:** no password, token, code or personal data.
- **Errors:** responses carry no stack trace and no internal error text.
- **Dependencies:** `bash scripts/check.sh` fails on a high-severity `npm audit` finding in a runtime package.

## Not decided yet
Authentication method, session storage, rate limiting, CORS for production, security headers and CSP.
