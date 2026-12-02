# Architecture

## Repository layout
```
angular-node-app/
├── client/                Angular app
├── server/                Express API
├── docs/                  this folder
│   └── milestones/        one file per milestone, one active at a time
├── scripts/
│   ├── dev.sh             checks local dependencies and runs dev.mjs
│   ├── dev.mjs            starts the client once the watched API signals readiness
│   └── check.sh           every check (format, types, build, audit), run before a pull request
├── .prettierrc.json       Prettier settings for the whole repository (`.prettierignore` lists what it skips)
└── package.json           root scripts that call into client and server; Prettier is its one dependency
```

## Client (`client`)
Angular 22 with standalone components, Signals and SCSS. The client has no test files.
`src/app/app.ts` is the shell (loading bar, sidebar, top bar and router outlet). It knows nothing about
customers: the customer page loads the list and shows its error banner. `app.config.ts` provides the router
and `HttpClient` with its loading interceptor.

```
src/app/
  shared/components/sidebar/  brand and main navigation: a bar across the top, a side column from 1024 px
  shared/components/topbar/   breadcrumb row
  core/layout/loading-bar/   the global loading bar
  core/layout/error-banner/   the global error message with "Try again"
  core/interceptors/          loading interceptor counts HTTP requests in flight
  core/services/              LoadingService; query-engine.ts keeps a list's query in the URL and loads it
  core/errors/                map HTTP errors to display messages
  shared/components/icon/     shows an icon by name from the static files in `client/public/icons/`; the names are listed in `icon-names.ts`
  shared/components/button/   the one button: text, optional icon, variant, always a native `<button>`
  shared/components/search/   the search field: label, placeholder, max length, debounce time, two-way `value`
  shared/directives/          debounce.directive.ts: reports what is typed in an `<input>` after a pause
  shared/components/empty-state/  the empty card: heading, text, optional icon, and an action passed as content
  shared/components/chip/     the chip: a label in one of three tones (active, pending, inactive)
  shared/components/tabs/     the tabs: label, optional count, selected; underlined, scrolling pills on phones
  shared/components/modal/    the modal: a native `<dialog>` with heading, content and footer slots
  features/customers/
    pages/customer.page.ts|html|scss  the routed page: loads the list; holds the "New customer" button, status
                                 tabs, search, error banner and the add/edit modal
    components/customers-list/   the result area: empty state, no-results state or the table
    components/customers-table/  the table (rows on phones)
    components/customer-form/    the add and edit form, shown in the shared modal
    services/                 everything of the feature that is not a component:
      customers.proxy.ts        HTTP
      customers.state.ts        signals computed from the query engine, the add/edit form, and the actions
      customers.config.ts       sortable columns and feature constants
      customers.model.ts        every type: the API types and the UI types; no values
      customers.functions.ts    pure functions
    customers.routes.ts
    index.ts
```

Add and edit are not routes. `CustomersState` holds a `formModal` signal (empty for a new customer, or the customer
to edit) and the customer page renders `<app-customer-form>` while it is set, so the feature has one route and no nested
router outlet. The state also holds the form itself: the typed form group and its validators, `saving`, `submitError`,
and `openForm()`, `closeForm()` and `submitForm()`. The page, the list and the form component hold nothing but
`state = inject(CustomersState)`: their templates read every value, limit and option from the state. The form's
template passes its modal and its two inputs to `submitForm(modal, inputs)`, which closes the modal after a save or
focuses the invalid field.
The form is shown in `<app-modal>` from `shared/`, a native `<dialog>` opened with `showModal()`: the browser traps
focus, closes on Escape and returns focus to the opener. A click on the backdrop closes it only when the press also
started on the backdrop, so selecting text and releasing outside keeps it open. While its `busy` input is true (the
form sets it during a save) the modal cannot be closed, so a failed save is always shown. The `<form>` element wraps the modal, so the submit button in
the modal's footer slot belongs to the form and Enter submits it. The design reference is `docs/DESIGN.md`.

The table component takes the customers and the current sort and renders plain cells. The sortable headers come
from `SORT_COLUMNS` in `customers.config.ts`.

The loading interceptor counts requests in flight and drives the loading bar.
The customer page displays `CustomersState.listError` in the banner. “Try again” calls `list()`. Dismissing the
banner (`dismissError()`) or receiving a successful list response clears it. Save failures appear in the customer form: a taken
email (409) on the email field, anything else as the same global message from `core/errors/`.

The flow is component → state → proxy → API.
The URL holds the list's query: `?q=levi&status=active&sort=name&order=asc`. A missing parameter means the default
(no search, "All", newest first). One file does the work for any screen like this: `core/services/query-engine.ts`.
`queryEngine(parse, load)` is given two functions and

1. listens to the URL's query parameters and turns them into a typed query with `parse`,
2. calls `load` with that query, cancels the previous request when a newer one starts (`switchMap`), and keeps the
   last result on screen while the next one loads,
3. exposes `query`, `result` and `error` as signals, `set()` to change query parameters, and `reload()`.

`CustomersState` creates the engine with `toListParams` (which accepts only known statuses, sort fields and orders,
and trims and caps the search text; anything else falls back to the default) and with the proxy's `list()`. Its
signals are computed from the engine, and `search()`, `filterBy()` and `sortBy()` only call `set()`. So the first
request, a refresh, a shared link, the back button and "Try again" all take the same path: URL → parse → load.
The list is requested when the state is created, which is when the customer page is.

The search is debounced in the view: `appDebounce` on the search field's `<input>` reports the typed text after
300 ms without typing, and only then does the state put it in the URL. The trimmed text goes into the URL, and the
router ignores a navigation to the URL it is already on, so an unchanged search, or a click on the selected tab,
sends nothing. The search box keeps the text exactly as typed (`term` is a `linkedSignal`): it is replaced by the
URL's term only when the two mean a different search, for example after the back button. A search replaces the
current history entry; a tab or sort change adds one.

`CustomersState` is provided at the customers route (`customers.routes.ts`), because only that screen uses it.
The customer page is the default route, so the list is requested when the application starts. Global tokens and shared classes are in `src/styles.scss`; mixins are in `src/styles/_abstracts.scss`.
`shared/` holds the icon and the button, which the shell and the feature both use, and the search field, the tabs, the
chip, the empty state and the modal. The search field shows the input and reports its value after the debounce time it is given; requests stay in
the feature state.

Icons are plain SVG files in `client/public/icons/`. They are copied to the output as they are, not compiled into the
JavaScript bundle, and the browser caches them. `<app-icon name="plus" />` paints the file as a CSS mask in the
current text colour, so an icon follows the colour of the button or text around it.

During development `ng serve` proxies `/api` to `http://127.0.0.1:3000` (`proxy.conf.json`), so the client
always calls relative `/api/...` URLs.

## Server (`server`)
Express 5 on Node 26. Node runs the TypeScript files directly, so there is no build step and the code
must be erasable TypeScript. The server has no test files.

| File | Role |
|---|---|
| `src/index.ts` | reads the environment and listens |
| `src/env.ts` | Zod schema for environment variables (`PORT`, default 3000) |
| `src/app.ts` | `createApp()` builds the Express app: 64 KB JSON body limit, feature routers under `/api`, error handler last |
| `src/shared/error-handler.ts` | the one error middleware: an `HttpError` or another client error keeps its status, anything else is logged and answered with 500, never with internal details |
| `src/health/health.routes.ts` | the health feature router |
| `src/customers/` | routes, Zod schemas, service with the in-memory store, seed data |
| `src/shared/http-error.ts` | `HttpError`: what a service throws for an expected failure, with the HTTP status (404, 409) |
| `src/shared/http-responses.ts` | the 400 answer for a failed Zod parse, with the field errors |
Endpoints today: `GET /api/health`, `GET /api/customers?q=&status=&sort=&order=` (returns `items`, `counts` per status
for the current search, and `total`), `POST /api/customers`,
`PUT /api/customers/:id`. Customers live in memory and reset when the server restarts.

A new feature gets its own folder `src/<feature>/` with routes, schema and service files.
Code that more than one feature uses lives in `src/shared/`. Only the entry point and app setup (`index.ts`, `app.ts`,
`env.ts`) sit directly in `src`.

## Not built yet
No database, no authentication, no pagination, no deployment setup. Each one is a decision to record here when it is made.
