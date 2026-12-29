# My Lift: the order server, and how it goes live

One file does the work: `core.mjs`. It runs the same way in four places.

| Where | File | For |
|---|---|---|
| Supabase | `supabase.ts` | the practice app on GitHub Pages. No bank is connected there, for ever |
| Cloudflare | `worker.mjs`, `wrangler.toml` | real orders: pages, server and clock in one Worker |
| inside a page | `my-lift/watch/` | one whole order that plays by itself |
| tests | `tests/mylift-server.test.js` | memory, D1 and Postgres, with a fast clock |

`flow.mjs` holds the steps of an order, their time limits and who hears what. `costs.mjs` and `my-lift/owner/rules.js`: costs,
sliders and the price book. `pay.mjs`: the bank side. `ring.mjs`: alerts. `store.mjs`: where it is kept.

## Practice server (Supabase)

1. Once: run what `node server/orders/deploy.mjs sql` prints. The tables get a schema of their own, `mylift`; the public
   data address of the project does not show it.
2. After each change on `main`: `node server/orders/deploy.mjs <commit>` prints the whole function. Its files come from that
   one commit, so a later push cannot change a running server.
3. The owner's first code: only its SHA-256 fingerprint is in the table (`docs`, kind `owner`). It works once; then the owner's own PIN counts.

## Real enquiries (before real orders)

The owner's page has a switch "Real enquiries". It needs one thing: a phone number that answers. Then the app takes names and numbers in place of practice
bookings: `POST /ask` (new), `/ask/<id>` (the customer's page), `/ask/<id>/del` (name and number gone at once). At most 30 a day from one address and 400 a day in all;
kept for 180 days after the last step. No money, no agreement, so the list below is not needed for it.

- Prices are called estimates until the owner has typed real costs. The licensed firm is named only when it is a real one, not the sample.
- The clock of the practice server runs with its visitors: without any visitor the repeated alert comes later.
- GitHub Pages is not allowed for a site that mainly serves a business (GitHub's terms for Pages). Good for a trial; for more, put the app on its own
  address with `worker.mjs` (below, `MODE` may stay "practice": enquiries work there too).

## Go-live list

The server refuses new orders until every line is there; the owner's page shows the same list under "Before real money".

- [ ] **A licensed firm:** name, licence number, a phone that answers. Its own people check, fit and sign.
- [ ] **Real costs** in place of the sample ones (owner's page, "Your costs").
- [ ] **Seller's name and complaints contact** (owner's page). The online selling rules ask for both.
- [ ] **Refund terms** agreed, and the agreement text (`my-lift/paper.js`) read by a lawyer.
- [ ] **Payment account** that gives each order its own bank number. `pay.mjs` is written for Cashfree **from memory of its
      documents**: compare every field with the current documents and run it in their sandbox (`CASHFREE_TEST = "1"`) first.
- [ ] **E-sign and e-stamp account.** Stamp duty is due before or at signing.
- [ ] **Web address**, and Cloudflare joined to this repository.

Then, with a computer (or with Claude and a Cloudflare key saved in the environment's settings):

```bash
cd server/orders
npx wrangler d1 create my-lift                      # put its id into wrangler.toml
node -e "import('./store.mjs').then(m => process.stdout.write(m.d1OrderTables))" > tables.sql
npx wrangler d1 execute my-lift --remote --file tables.sql && rm tables.sql
npx wrangler secret put CASHFREE_ID && npx wrangler secret put CASHFREE_SECRET
npx wrangler deploy                                 # SITE in wrangler.toml = the web address; MODE stays "practice"
node ../../tests/mylift-live.js https://THE-ADDRESS/    # one practice order there
```

Only then `MODE = "live"`, deploy again, pay one real ₹1 check fee (slider) and send it back. Tell the bank to send its
messages to `https://THE-ADDRESS/api/hook`.

## Before the app may say more

- The equal-share rule for flats (June 2026) was read on law websites only, so the app does not quote it as law.
- The sizes on the architect's sheet are samples until the licensed firm confirms them.
