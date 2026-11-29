# Design

The design is the canvas "Law-Yal Customer Management", made before the build. It has one board per screen.

Open the matching board before building or changing a screen.

| Board | Screen | Built in |
|---|---|---|
| Customers — desktop | sidebar, top bar, status tabs, search, sortable table | `shared/components/sidebar/`, `shared/components/topbar/`, `features/customers/pages/`, `components/customers-list/`, `customers-table/`, `shared/components/tabs/`, `chip/` |
| Add / edit customer | modal with contact details and status cards | `shared/components/modal/`, `features/customers/components/customer-form/` |
| Customers — mobile | pill tabs, search, two-line rows with a status badge | the same components, below the `md` breakpoint |
| Loading, empty & error states | the empty card; loading and error are global (see below) | `shared/components/empty-state/`, `core/layout/loading-bar/`, `core/layout/error-banner/` |

## Tokens
Colours, spacing, radii, shadows and status palettes are CSS custom properties in `client/src/styles.scss`,
taken from the canvas (accent `#2453D6`, ink `#0F1115`, lines `#E7E9ED`). Text uses the system UI font.
Controls are 36 px high from the `md` breakpoint and 44 px below it.

## On the canvas but not built
These have no requirement in `docs/PRD.md` and nothing in the API behind them, so they are left out instead of
shown as dead controls:
Export, Import CSV, row checkboxes, pagination, "Jump to", notifications, the "more actions" menu,
the Overview / Cases / Reports / Settings navigation, the signed-in user block, "Last edited by", and the mobile bottom navigation.

## Changed from the canvas (owner's decisions)
- The page title "Customers" and its description line above the list are not shown. The `h1` stays for screen readers.
- The "New customer" button sits in the top bar row at every width, aligned with the end of the content.
  It is still rendered by the customer page: the main area and the top bar share the first grid row (`app.scss`), and
  the page's first row has the top bar's height (`--topbar-height`), so the shell and the top bar do not know about the button.
  Below `lg` the sidebar is a bar across the top of the page (brand at the start, navigation at the end).
- The content column (top bar and page) is at most 64rem wide (`--content-width`) and centred next to the sidebar, not the canvas's left-aligned 1240 px.
- On phones the status pills fade out at the right edge, so it is clear the row scrolls to more options.
- Loading and errors are global, not the canvas's skeleton rows and error card: a loading bar at the top of the page
  and one error banner at the bottom with "Try again". The one placeholder is in the status tabs: a grey pulsing pill
  stands in for each count until the first response arrives, so the tabs never show a wrong `0`.
- Add and edit open in a centred modal (a bottom sheet on phones), not the canvas's slide-over panel, and have no URL.
- The customer reference (`CUS-1048`) is not built: not in the API, not under the name in the table, and the modal
  has no subtitle.
- The avatar with initials and the relative age ("3 days ago") under the date are not built: the row shows the
  name and a plain date. An empty search or status shows one "No matching customers" message.
- The "Showing N of N" line under the table is removed.
- Sorting is done from the table's column headers only. Phones show rows without headers, so there is no way to
  change the sort on a phone; the list stays in the default order (newest first). The canvas's phone sort icon is not built.
- Error text has no error code or request id, because the API does not return one.
