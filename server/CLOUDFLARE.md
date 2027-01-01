# The website on Cloudflare (free)

GitHub Pages is not meant for running a business. Cloudflare's free plan answers files without a traffic limit.
The company server (Supabase) stays where it is; only the pages move.

## Put it online

1. Make a free account at dash.cloudflare.com, in the company's name, with two-step login on.
2. **Workers & Pages → Create → Import a repository** and choose this repository, branch `main`.
3. Leave the build command empty. Deploy command: `npx wrangler deploy`. Press **Deploy**.

`wrangler.jsonc` does the rest: `server/site.mjs` collects the public files in `dist/site` with the safety headers, and
`server/site-worker.mjs` answers folders. Every address ends the same as on GitHub Pages (`/AIEC-Elevator-OS.html`, `/new/`, `/my-lift/`).
Every later merge into `main` goes online by itself.

With the final address known, set the build variable `SITE` to it (for example `https://aiec-os.example.workers.dev/`): share links
and their pictures then name the new address. Before that they still name GitHub Pages.

## Move phones from the old address

A phone keeps its work under the web address. At a new address the app opens empty. So:

1. **Keep the old address online.** Nothing is switched off.
2. New people start at the new address.
3. Move a phone that already has work only when its Me page shows that everything is sent. Office phone: **Back up now**, then at the new
   address **Restore the company from backup** with the recovery code. Everyone else: a new login code from the office.
4. Close the old app on that phone, so nobody works in it by mistake.
5. Lift stickers and the Android app still name the old address: print stickers and give out the Android app only after the move.

Not for card numbers: Cloudflare's free terms do not allow taking card details on the pages.
