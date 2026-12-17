# Handoff: 17 December 2026

## What changed
- **Pull requests 1 to 3 are merged.**
  - #1: price guide, with 6 tests.
  - #2: database schema, with RLS on every table and 13 security tests.
  - #3: request form, demo shop login and requests page.
- **Fixed a slow first send.**
  - **What was wrong:** the first request took 2.7 seconds because the in-browser database started only when the button was pressed. Once started, each send took 6 to 11 ms.
  - **The fix:** the database now starts as soon as someone moves to or focuses the form. Measured afterwards: 20 ms to send.
- **Fixed a wrong message.** The rate-limit message told visitors to press "Reset demo", but that button only exists on the shop page. It now says to reload the page.

## What is blocked
- **Another Vercel project is linked to this repository by mistake.** It came from a first import attempt. Vercel would have published this app's `main` branch over that project's public address.
  - **Contained, not fixed.** That project now has an ignore-build command (`exit 0`). A test commit confirmed its build was canceled while this project built normally.
  - **The real fix** is to disconnect the repository in that project's Settings → Git. That needs the dashboard; it can't be done from the tools available today.

## What is next
- **Check the production site logged out** once this README and handoff note are merged.
- **Possible improvement:** the in-browser database adds about 3-4 MB on the request and shop pages. It's fine for a sample. A real deployment would use a hosted Supabase project instead.
