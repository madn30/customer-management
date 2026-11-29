# Customer Management

A small customer management app: an Angular client and an Express API with in-memory data.
List, search, filter by status, sort, add and edit customers.

**Contents:** [Quick start](#quick-start) · [API](#api) · [Architecture](#architecture-and-technical-choices) ·
[Tests](#tests) · [AI usage](#ai-usage) · [Known limitations](#known-limitations-and-next-steps)

## Quick start

### 1. Requirements

| Tool | Version | Why |
|---|---|---|
| Node.js | 26 or newer | The API runs its TypeScript files directly, with no build step. Check with `node -v`. |
| npm | comes with Node.js | Installs the packages of the client and the server. |

There is no database and nothing to configure.

### 2. Start the app

From the repository root:

```bash
bash scripts/dev.sh
```

That one command does everything:

1. Installs the packages of `client` and `server` if they are missing.
2. Starts the API and waits until it is listening.
3. Starts the Angular dev server.

### 3. Open it

| What | Address |
|---|---|
| The app | http://localhost:4200 |
| The API | http://127.0.0.1:3000/api/customers |
| API health check | http://127.0.0.1:3000/api/health |

Press **Ctrl+C** to stop both.

### Other commands

All of them run from the repository root.

| Task | Command |
|---|---|
| Install packages by hand | `npm ci`, `npm --prefix client ci` and `npm --prefix server ci` |
| API only (restarts on change) | `npm run dev:server` |
| Client only | `npm run dev:client` |
| Type check client and server | `npm run typecheck` |
| Format the code with Prettier | `npm run format` |
| Production build of the client | `npm run build` |
| Every check: format, type check, build, `npm audit` | `bash scripts/check.sh` |

### Data source

The API keeps customers in memory and starts with eight seed customers
(`server/src/customers/customers.seed.ts`). Restarting the API resets the data.

### Good to know

- **The client talks to the API through a proxy.** The dev server forwards `/api` to the API
  (`client/proxy.conf.json`), so the client always calls relative `/api/...` addresses.
- **The API listens on 127.0.0.1 only**, because it has no sign-in.
- **Port 3000 is taken?** Start the API on another port with the `PORT` environment variable, for example
  `PORT=3001 bash scripts/dev.sh`, and set the same port in `client/proxy.conf.json`.
- **"The API did not report a successful startup within 15 seconds"** means the API failed to start. The error
  above that line says why; the usual causes are a Node.js version below 26 or a port already in use.

## API

| Method | Path | Notes |
|---|---|---|
| GET | `/api/customers?q=&status=&sort=&order=` | `q` searches name and email. `status` filters. `sort`: `name`, `email`, `status`, `createdAt`. `order`: `asc`, `desc`. Returns `{ items, counts, total }`; `counts` is per status for the current search. |
| POST | `/api/customers` | Body: `name`, `email`, `status` (`active`, `pending` or `inactive`). 201, 400 on invalid input, 409 when the email exists. |
| PUT | `/api/customers/:id` | Same body. 200, 400, 404, 409. |
| GET | `/api/health` | `{ "status": "ok" }` |

## Architecture and technical choices

### Client (`client/src/app`)
Organised by feature, with `core/` for app-wide infrastructure and `shared/components/` for common UI.
Customer data flows through
**component → state → proxy → API**.

```
app/
  core/layout/                   global loading bar and error banner, one folder per component
  core/interceptors/             loading interceptor for the global loading bar
  core/services/                 global loading state; query-engine.ts keeps a list's query in the URL and loads it
  core/errors/                   HTTP error message mapping
  shared/components/sidebar/     main navigation
  shared/components/topbar/      breadcrumb
  shared/components/icon/        shows an icon by name from the static files in public/icons/
  shared/components/button/      the one button component: text, optional icon, variant
  shared/components/search/      the search field: label, placeholder, max length, debounce time, two-way value
  shared/directives/             debounce.directive.ts: reports what is typed in an input after a pause
  shared/components/empty-state/ the empty card: heading, text, optional icon and action
  shared/components/chip/        the chip (used for a customer's status): label and tone
  shared/components/tabs/        the tabs (used as the status filter): label, count, selected
  shared/components/modal/       the modal: heading, content and footer slots
  features/customers/
    pages/customer.page.*        the routed page: loads the list; button, status tabs, search, banner, modal
    components/customers-list/   the result area: empty, no results or the table
    components/customers-table/  the table (two-line rows on phones)
    components/customer-form/    add and edit, one typed reactive form in the shared modal
    services/
      customers.state.ts         signals computed from the query engine, and the actions
      customers.proxy.ts         calls HttpClient
      customers.config.ts        sortable columns, labels, messages, limits and debounce time
      customers.model.ts         every type: the API types and the UI types
      customers.functions.ts     pure functions: reading the URL's query, sorting, view selection, validation messages
    customers.routes.ts
```

`shared/` holds the reusable building blocks: the button, the icon, the search field, the
tabs, the chip, the empty state and the modal. Icons are static SVG files in
`client/public/icons/`, served as they are and cached by the browser, not compiled into the bundle; the icon component
paints them as a CSS mask so they take the surrounding text colour. There is no store library on purpose: one list does not need NgRx.

- **Signals for state, RxJS only where time matters.** What the screen shows is signals and `computed`. RxJS is used
  for the debounce in the search field and for cancelling a replaced list request.
- **Standalone components, `OnPush`, `inject()`, the built-in control flow.** No NgModules.
- **No UI library.** A table, a form and a few buttons did not justify one. Styling is plain SCSS with CSS custom
  properties as design tokens (`client/src/styles.scss`) and a breakpoint mixin.
- **Built from a design.** I designed the screens first (`docs/DESIGN.md` links the canvas and lists what was built).
  Controls on the design with no requirement and no API behind them (export, bulk select, pagination, extra
  navigation) are left out instead of shown as dead buttons.
- **The table is plain markup.** One row template with five cells; only the four sortable headers come from a
  short list in `customers.config.ts`. I built a generic shared table first, then a config-driven one, and removed
  both: for one table they were abstractions with a single user.
- **Search and sort run on the server.** The client never holds more than the current result, so the same code
  works when the list is too long to load at once.
- **Add and edit share one form in a modal.** The customer page holds which customer is being edited in a signal and
  shows the form while it is set; add and edit are not routes, so there is one route (`/customers`) and no nested
  router outlet. The modal is a shared component (`shared/components/modal`) around a native `<dialog>`, so the
  browser handles the focus trap, Escape and returning focus. On a phone it is a sheet at the bottom. The form's email rule is the same pattern the API uses (Zod's), so the two
  agree on what a valid address is.

### Customers available at startup
`CustomersState` is provided at the customers route, the only screen that uses it.
The customer page is the default route. Creating its state starts the query engine, which reads the URL and sends
the first list request.
The shell renders while the request runs.

### The list's query lives in the URL
Search, status tab and sort are query parameters: `/customers?q=levi&status=active&sort=name&order=asc`.
One file handles this, `core/services/query-engine.ts`: it listens to the URL, turns the parameters into a typed
query with a parse function, loads the list with a load function, cancels a request that a newer one replaces, and
exposes the query, the result and the error as signals. The customers state gives it those two functions
(`toListParams` and the proxy's `list`) and only changes the URL when the user searches, picks a tab or sorts.
A refresh, a shared link and the back button therefore show the same list, and a hand-edited link with unknown
values falls back to the defaults.

### "Searching should feel responsive and should not unnecessarily overload the API"
The debounce is `shared/directives/debounce.directive.ts`, used by the search field; the rest is in
`core/services/query-engine.ts` and `features/customers/services/customers.state.ts`:

1. **Debounce 300 ms.** The search term changes only after the user pauses. Typing "hamilton" sends one request, not eight.
2. **Trim and skip unchanged terms.** The trimmed term goes into the URL, and the router ignores a navigation to the
   URL it is already on. Adding a space, or typing a letter and deleting it within the pause, sends nothing.
3. **Cancel the stale request.** The query engine switches to the newest request (`switchMap`), which aborts the
   previous one, so an old slow response can never overwrite newer results.
4. **Keep the current rows on screen while the next result loads.** The only loading indicator is the thin global
   loading bar at the top, so nothing flashes on every keystroke.
5. The first load, sort changes and status tabs are not debounced: they are single deliberate actions.
6. The server caps the search term at 100 characters and takes the sort field from a fixed list.

### Empty and error states
The loading interceptor counts active HTTP requests and drives the loading bar. `CustomersState` reports a
list failure to the global banner. “Try again” reloads the list, and a successful list response clears the
banner. A failed save shows its message in the customer form.

The list itself has three states, chosen by one pure function (`toListView`): "No customers yet" with a
"New customer" button, "No matching customers", and the list.
The form shows field errors, a message on the email field when the API answers 409, and a general message
when the save fails.

### Smaller screens
Mobile first. Below 768 px each customer is a two-line row (name and date, email and status) that opens the
modal when tapped, the status tabs are pills that scroll sideways, with a fade at the right edge to show there is more, and the
modal is a sheet at the bottom of the screen. From 768 px it is a table with sortable
column headers (`aria-sort`). The brand, navigation and breadcrumb are always shown: as a bar across the top on
small screens and as a sidebar from 1024 px.

### Server (`server/src`)
Express 5 with a folder per feature: routes (HTTP only), schema (Zod), service (the rules; it throws an `HttpError`
with the status for "not found" and "email taken", and the one error handler answers it).
Every body, id and query string is parsed with Zod. `id` and `createdAt` are set by the server and rejected if the
client sends them. Emails are unique without regard to case. One error handler answers with a generic message.

## Tests
There are no test files, in the client or in the server. Both are checked by strict TypeScript, the client also by
Angular's strict template check in the build, and I checked the running app by hand in a browser at desktop and
phone widths.

What I would test first: every API endpoint over real HTTP (validation, 404 and 409 cases), the search (one request
after typing stops in the debounce directive, the replaced request cancelled in `customers.state.ts`, error and
retry), the pure functions, the form through what the user sees, and one end-to-end
run of add → search → edit in a real browser with Playwright.

## AI usage
- **Tool:** an AI coding assistant.
- **Used for:** setting up the project conventions, the review agents and a post-edit type-check hook (these
  tool files are not part of this repository), implementing the API and the Angular feature against those conventions,
  and checking the running app in a browser at desktop and phone widths.
- **Changed or rejected:**
  - The first setup included a quiz/tutor agent and command. I removed them as out of scope.
  - The design canvas I made with the assistant included export, CSV import, bulk selection, pagination and extra
    navigation. I left them out of the build because nothing in the assignment or the API backs them.
  - Angular Material and a JSON-file store were on the table; I chose plain SCSS and in-memory data to keep the
    solution small and every line explainable.
  - Angular's `rxResource` was considered for loading the list and rejected: it clears the current value when its
    parameters change, which makes the table flicker on each search. Calling the proxy from `list()` keeps the rows visible.
  - I ran two review agents (code and security) on the result and fixed what they found: the email rule in the
    form did not match the API's, a `?id=` query parameter could turn the add form into an edit form, and the API
    listened on every network interface.
  - The first version of `server/src/index.ts` printed "Server listening" even when the port was already taken,
    because Express 5 passes the listen error to the callback. It now fails with the error.

## Known limitations and next steps
- **No authentication.** Every endpoint is open. A real system needs sign-in and per-user access rules first.
- **Data is in memory** and resets on restart. Next step: a database behind the same service interface.
- **No pagination and no cap on the number of customers.** Fine for a small list; a long one needs `limit`/`offset`
  (or a cursor), a total count and a rate limit on writes.
- **Add and edit have no URL.** They open in a modal from the list, so they cannot be linked to or reloaded, and the
  back button does not close the modal. Next step if that matters: `GET /api/customers/:id` and routes for the form.
- **No sorting on phones.** Sorting is done from the table's column headers, and below 768 px the rows have no
  headers, so the list stays newest first. Next step: a sort control for small screens.
- **No delete**, because it was not required.
- **No concurrent-edit protection.** Two people editing the same customer: the last save wins.
- **The phone row layout restyles a `<table>`**, which some screen readers then announce without table semantics.
- **Not set:** rate limiting, security headers and CORS for a production deployment.
- **English only**, no i18n.
