# Product requirements

Source: the "Angular Front-End Developer — Home Assignment" PDF. Timebox for the core frontend: 3–4 hours.
Priority: a clear, working solution over extra features or visual polish.

## The product
A small Customer Management application built with Angular.

## Core requirements
1. Display a list of customers with name, email, status and creation date.
2. Users can search for customers and sort the results.
3. Users can add and edit customers.
4. Customer information is available when the application starts.
5. The app handles "no customers" and "something went wrong".
6. The app is usable on desktop and on smaller screens.

## Product requirement
"Searching should feel responsive and should not unnecessarily overload the API."
The approach is ours to choose and must be explainable.

## Technical guidelines
- Angular and TypeScript. Angular Material or another UI library is allowed, not required.
- Readable, maintainable, appropriately scoped code. No unnecessary abstractions.
- Tests are optional. If there are tests, the README says what would be tested next.
- No credentials, secrets or proprietary code.

## Optional backend
A small Node.js backend (Express) with REST endpoints for listing, searching, creating and updating customers,
with in-memory or file-based persistence. Not expected inside the frontend timebox.

## What to submit
- A Git repository link or a ZIP of the source without `node_modules`.
- A README with setup and run instructions, including how to start the data source and the backend.
- A short explanation of the main architecture and technical choices.
- A short AI-usage note: tools used, what for, and at least one suggestion that was changed or rejected.
- Known limitations and what would be improved with more time.

## Follow-up
The author may be asked to explain or modify any part of the code in a discussion, so every part must be understood.

## Open points (not stated in the assignment)
- The values of `status`. Taken from the design canvas: `active`, `pending` and `inactive`.
- Which fields are searched and which are sortable. Assumed: search in name and email; sort by name, email, status and creation date.
- Filtering by status is not in the assignment. It is built because the design canvas has it.
- The search text, the status tab and the sort are kept in the URL (`?q=&status=&sort=&order=`), so a refresh or a
  shared link shows the same list (owner's decision).
- Deleting customers is not required and is not built.
