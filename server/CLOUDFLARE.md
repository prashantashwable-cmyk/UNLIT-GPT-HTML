# The website on Cloudflare (free)

GitHub Pages is not meant for running a business. Cloudflare's free plan answers files without a traffic limit.
The company server (Supabase) stays where it is; only the pages move. The address on GitHub stays online as well.

## Put it online

Once, on a laptop. Cloudflare has to be told by the account's owner that it may read this repository, so nobody else can do it.

**First:** on GitHub, `main` has to be the default branch (repository **Settings → General → Default branch**). Cloudflare takes the default branch. An older one has no
`wrangler.jsonc`; then Cloudflare guesses, and tries to publish that whole old folder with the working files in it.

1. Log in to Cloudflare with two-step login on and open <https://dash.cloudflare.com/?to=/:account/workers-and-pages>.
2. **Create application → GitHub**. Allow only this repository (**Only select repositories**) and choose it.
3. Fill in the form, then **Save and Deploy**:

   | Field | Value |
   |---|---|
   | Project name | `aiec-os` |
   | Git branch (when the form shows it) | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Everything else | leave as it is |

4. The address is `https://aiec-os.<account name>.workers.dev/`. Not nice? **Workers & Pages → Change**, next to **Your subdomain**. Change it now or never: phones keep
   their work under the address.
5. In the project: **Settings → Build → Branch control**. Production branch: `main`. **Enable Preview Builds**: off, so that unfinished versions get no public address.

From then on every merge into `main` goes online by itself. `wrangler.jsonc` says what is published: `server/site.mjs` collects the public files in `dist/site` with the
safety headers, and `server/site-worker.mjs` answers folders. Every address ends the same as on GitHub Pages (`/AIEC-Elevator-OS.html`, `/new/`, `/my-lift/`).

Something wrong after an update? **Workers & Pages → aiec-os → Deployments**, the three dots beside the version before, **Rollback**.

## Check it

    node tests/site-live.js https://aiec-os.example.workers.dev/ apps

compares every file with this repository and looks at folders, safety headers, compression and the four apps, with and without internet. With the final address in
`server/site-address.txt` (one line) the same check runs on GitHub after every merge, and the link pictures of My Lift name the new address. Share links in the apps
need nothing: an app shares the address it was opened from.

## An own web address

Cloudflare means `workers.dev` for hobby projects that are not critical for a business, and a name of its own belongs to the company whoever does the hosting. It costs a
little every year. Decide before the staff start and before lift stickers are printed: a sticker carries the address for years.

1. Buy the name, or use one the company already has, and add it to the same Cloudflare account (the name has to use Cloudflare's name servers). Does it already carry
   e-mail or a website? Then compare the list of records Cloudflare copies with the old one before changing the name servers, or e-mail stops.
2. **Workers & Pages → aiec-os → Domains → + Add Domain**, for example `app.` in front of the name. The `workers.dev` address keeps working (`wrangler.jsonc` says so).
3. Switch off for that name, because they change the pages on the way: **Web Analytics** (automatic setup) and **Email Address Obfuscation**. The check above notices them.
4. Write the address into `server/site-address.txt`.

## Move phones from the old address

A phone keeps its work under the web address. At a new address the app opens empty. So:

1. **Keep the old address online.** Nothing is switched off.
2. New people start at the new address.
3. Move a phone that already has work only when its Me page shows that everything is sent. Office phone: **Back up now**, then at the new
   address **Restore the company from backup** with the recovery code. Everyone else: a new login code from the office.
4. Close the old app on that phone, so nobody works in it by mistake.
5. Lift stickers and the Android app still name the old address: print stickers and give out the Android app only after the move.

Not for card numbers: Cloudflare's free terms do not allow taking card details on the pages.
