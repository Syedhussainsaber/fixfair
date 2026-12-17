# Fixfair (sample)

A sample car-repair site built to show row-level security done carefully.
**All cars, shops, prices and contacts are made up.**

- **Price guide:** pick one of 5 cars and one of 6 symptoms. See the usual repair, what a shop checks first, and a parts and labor range in US dollars.
- **Request a shop:** send the repair to one of 2 invented shops. Contact details are fixed to a sample contact.
- **Shop login and requests page:** each demo shop sees only its own requests.

Stack: Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL rules written for Supabase, run in the browser with [PGlite](https://pglite.dev).

## Demo logins

| Shop | Email | Password |
|---|---|---|
| Northside Auto Care | owner@northside.example | northside-demo |
| Harbor Street Garage | owner@harbor.example | harbor-demo |

These are shown on purpose so a reviewer can try both shops.

## How the security works

All rules are in [`lib/schema.ts`](lib/schema.ts).

1. **Row-level security is on for every table.** With RLS on and no policy, nobody can read or change a row.
2. **Default access is taken away first.** Supabase grants every role full access to new tables in `public`, so the schema revokes it all and grants back only what each role needs:
   - Visitors (`anon`): add a request, and only the shop, car, symptom and time columns.
   - Shops (`authenticated`): read requests, and update only the `status` column.
   - Nobody can delete.
3. **Policies decide which rows.** A shop reads and updates a request only if `auth.uid()` belongs to that request's shop. The update policy also checks the row after the change, so a request can't be moved to another shop.
4. **Guard rails for a public demo:**
   - Check constraints allow only the preset sample contact.
   - A trigger refuses more than 10 new requests in 10 minutes.

[`lib/db.ts`](lib/db.ts) runs every query the way Supabase's API does. It switches to the `anon` or `authenticated` role and sets the JWT claims for one transaction only.

## Tests

```bash
npm install
npm test
```

19 tests (Node's built-in test runner):
- **6 for the price calculation:** exact figures, rounding, and every car and symptom pair.
- **13 security tests** against the real schema in Postgres:
  - A visitor can send a request but can't read any.
  - Shop B can't read or change shop A's requests.
  - A shop can't move a request to the other shop.
  - Nobody can delete.
  - A real contact is refused.
  - The 11th request in 10 minutes is refused.
  - RLS is on for every table.

## What this sample does not do

- **It is not connected to a hosted Supabase project.** The SQL is written for Supabase (`auth.uid()`, `anon` and `authenticated` roles). It has only been run in PGlite, with a small setup file (`LOCAL_SHIM_SQL`) that provides those Supabase pieces.
- **The login is a stand-in.** The two demo accounts are checked in the browser. On a real project, Supabase Auth would check the password and issue the token the database reads.
- **Data lives only in your browser tab.** Each visitor gets their own in-memory database, and reloading the page clears it. Nothing is sent to a server.
- **The browser database is about 3-4 MB to download.** It loads only when someone reaches the request form or the shop page.

## Running locally

```bash
npm install
npm run dev
```

Sample by Syed Hussain Saber.
