# Job Application Tracker

A small, local-first web app to track job applications: company, role,
location/work model, status, application date, follow-up date, posting URL
and notes — with status filters, per-status counters, and a "follow-ups due"
reminder list.

Built with **Next.js (App Router), TypeScript, React and Tailwind CSS**.
All data stays in the browser via `localStorage`; there is no backend and
no account. First load shows three clearly-labelled fictional sample
entries so the board is understandable immediately.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

Type check:

```bash
npm run typecheck
```

## How it works

- `lib/types.ts` — the `Application` model and the status vocabulary
  (`saved → applied → interview → offer`, plus `rejected` / `withdrawn`)
- `lib/store.ts` — localStorage load/save with runtime validation of stored
  data, per-status counting, and due-follow-up selection
- `app/page.tsx` — the board UI: summary filter chips, due-follow-up
  banner, add form, and application cards with inline status changes

## Why I built it

During my own job search I needed one honest overview instead of scattered
notes: what I applied to, where each application stands, and when to follow
up. This is that tool, kept deliberately small and private by design.

## Known limits

- Data lives in one browser's `localStorage`. Clearing site data
  deletes it, and there is no sync between phone and laptop.
- No import/export yet, so a backup means copying the storage by hand.
- Follow-up reminders only show when the page is opened; nothing is
  sent anywhere.

## Next steps

- JSON export/import for backups
- Filter by company search, not only by status
- Optional due-date sorting on the board
