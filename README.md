# selfmadedevs CRM (build 01)

A one-day CRM, built with AI agents for **Vibecoding a SaaS a day**, a series
on the selfmadedevs channel.

- Video: (link coming soon)
- Stack: Next.js 16 (App Router, Cache Components) and SQLite (better-sqlite3)

## What it does

- Pipeline board with five stages (Lead, Qualified, Proposal, Won, Lost). Drag a deal to move it.
- Deal page with notes.
- Contacts list with search and a form to add contacts.
- Everything persists in a local SQLite file (`data/crm.db`), seeded with fictional data.

## What it does not do (yet)

No login or users, no permissions, no email, no CSV import, no reports, no
multi-tenancy. It is a one-day minimum product, not a replacement for a real CRM.

## Run it

```bash
npm install
npm run build && npx next start -p 3100
```

End-to-end check of the main flow (needs Google Chrome):

```bash
node scripts/e2e.mjs http://localhost:3100
```

## The bug of the day

The first build passed every test and still shipped a white page. The default
`globals.css` styled `body` outside Tailwind's layers, and in Tailwind 4
unlayered CSS beats utility classes. The fix moved those rules into
`@layer base`. Caught by looking at a screenshot, not by the test.

## License

MIT
