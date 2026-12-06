# AIEC Lift Customer

A separate app for **new customers** of ALL INDIA ELEVATORS COMPANY: learn about lift types, send a guided lift
enquiry with photos, ask for a site survey, follow the enquiry, and — once AIEC accepts it — open the normal AIEC
customer account. It does **not** contain or change any staff tool; AIEC Elevator OS stays the business system.

Live: `https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/aiec-new-customer-app/` · English, हिंदी, मराठी · works on
phone width · installs as its own app (and as an Android app, see `android/`).

## What the customer can do (Phase 1)
| Screen | What it does |
|---|---|
| Welcome | Language, how it works, Get Started, "I already have an AIEC customer account" (opens AIEC Elevator OS) |
| Your details | Name, mobile, optional email, a 4–6 digit PIN, consent. The PIN locks this app and later opens their AIEC account |
| Top of every screen | **Language** (EN / हि / म, a small menu) and **theme** (automatic → light → dark; automatic follows the phone). The choice is remembered and applied before the page draws |
| Home | One card per enquiry with its status, "New enquiry for another lift or building", continue a half-done form, explore, book a survey, quotations, help, and "How it works": the six steps from enquiry to handover |
| Explore Lifts | A drawing for every lift type (passenger, home, residential, commercial, hospital, goods, car lift, dumbwaiter, external) with "how many people" sizes; picture explainers for machine room / MRL and rope / hydraulic; **Parts of a lift** (a numbered drawing: tap a number for the plain meaning of machine room, headroom, shaft, cabin, landing door, pit); **Which lift suits me?** (3 taps, then a suggestion that can start the enquiry with the answers filled in). No suitability promise: "confirmed only after AIEC checks your site" |
| Short enquiry | **Screen 1:** 📍 "Use my location" (one tap fills the place and the address; or type it), building type (4 tiles), new or existing, **how many lifts** (− / + counter, starts at 1), floors (− / + counter, starts at "I don't know"), when the lift is needed · **Screen 2:** two photos (front, where the lift will go; a third is optional) · **Send:** a short summary, one consent tick. "Add more details (optional)" holds lift type (guessed from the building), people, shaft, budget, site visit, finance interest (own consent) and a note. Name and phone come from sign-up. Saved on the phone at every step |
| My Enquiry | A list when there is more than one enquiry (one per building or site). Each has its reference `AIEC-ENQ-YYYY-XXXXXXXX`, steps (submitted → under review → accepted / more information / not proceeding), the office's message, what was sent, and **Change my enquiry** until AIEC accepts it |
| Compare Quotes | How AIEC Contract and the licensed-partner Marketplace differ, and that quotations arrive in the AIEC account after the survey |
| Profile | Language, lock, privacy notice, remove my details from this phone |
| Help | Questions and answers, call / WhatsApp / email (only when AIEC fills them in), "call 112 if someone is trapped" |

## Several lifts, and changing an enquiry
* **Several lifts in one building:** "How many lifts?" on screen 1. The office sees "Number of lifts: N".
* **Another building or site:** a separate enquiry with its own reference. The phone keeps all of them; each one is
  sent, checked and opened on its own, and each carries "Other enquiries from me" so the office sees the link.
* **Changing after sending:** the same three screens open filled in. It is sent again with the **same reference** and
  points to the earlier version, so the office sees one up-to-date request marked "changed". If the earlier version
  never left the phone, the waiting copy is simply replaced. After AIEC accepts, changes are made with AIEC inside the
  customer account (the enquiry has become a job).
* **One login for several lifts:** when the office accepts a second enquiry from the same app account (the same random
  account key and PIN, which only that phone has), AIEC Elevator OS adds the new lift to the existing customer login
  instead of making a second one, and its checks show "Same customer: another lift" in green. The same phone number on
  a different account is **not** linked (there is no OTP, so a number alone proves nothing).
* An enquiry saved by the previous version of the app is kept and shown in the new list.

## Pictures and photos
* Every icon and drawing is drawn for this app in `art.js` (inline SVG, AIEC navy and gold, about 12 KB). Nothing is
  copied from the internet, nothing is downloaded, and the pictures look the same on every phone and work offline.
  There are no emoji, because they look different on every phone and show as empty boxes on some.
* **AIEC's own photos:** put a photo of a real AIEC installation in `photos/` (landscape, under 150 KB) and add a line
  to `window.PHOTOS` in `content.js`, for example
  `{ file: 'photos/pune-home-lift.jpg', lift: 'home', t: ['Home lift, Pune', 'होम लिफ्ट, पुणे', 'होम लिफ्ट, पुणे'] }`.
  It then appears in Explore and on that lift's page. Use real AIEC jobs only, never stock photos.

## How it connects to AIEC (real, nothing simulated)
1. **Send.** The enquiry is locked on the phone with the AIEC office's public key and left in the company server's
   request box (`POST /request`), the same box AIEC Elevator OS already uses for new-lift enquiries. The server
   cannot read it. Success is shown **only** when the server answers OK. Without internet it waits on the phone,
   clearly marked "not sent yet", and goes by itself when the phone is back online.
2. **Office.** Admin/Sales see it in AIEC Elevator OS → *New lift enquiries from the app*, with a card
   "From the AIEC Lift Customer app" (reference, every answer, survey request, finance interest), the photos, the
   location and the usual duplicate checks. They accept, ask for more information, or refuse.
3. **Accept** makes the normal new lead (the app's answers go in the lead note for Sales), the customer login with the
   PIN the customer chose, and — if the customer gave finance consent — the finance interest record.
4. **Answer.** The office's answer waits in a private box only this phone can open. The app checks every minute while
   open and on "Check for an update". On "accepted", **Open my AIEC customer account** opens AIEC Elevator OS on the
   same phone, signed in as the customer, showing only their own lift.

The app holds no database password, no server key and no price list. It cannot change a status, a price or a payment.

## Setup for AIEC
Edit `config.json` (then push; the live site updates in about a minute):
```json
{ "server": "", "phone": "", "whatsapp": "", "email": "" }
```
* `server` — leave empty to use the company server in `../server.json` (the one AIEC Elevator OS uses).
* `phone`, `whatsapp`, `email` — AIEC's public contact details for the Help screen. Until they are filled in, the app
  says that they will appear later (it never shows a made-up number).
* The office must have the company server switched on in AIEC Elevator OS (Me → Company server) so the public key is
  published; otherwise the app says the server is not set up and keeps the enquiry on the phone.
* **Server pausing.** On the Supabase free plan an unused project is paused; the app then says "AIEC server not
  answering" (not "no internet") and keeps the enquiry on the phone, retrying every minute. The workflow
  `.github/workflows/keepalive.yml` calls the server every two days and fails (GitHub emails the owner) if it does not
  answer; then restore the project in the Supabase dashboard. A paid Supabase plan never pauses.

## Tests
`node tests/custapp-static.test.js` (words, secrets, config) and `node tests/custapp.test.js` (end to end with a real
local company server: register → enquiry → offline queue → office asks for more → resend → office accepts → the
customer's AIEC account opens). Both are in `tests/run-all.js`.

## Not in Phase 1 (honest list)
* **OTP by SMS** — needs an SMS provider and DLT registration. Today AIEC confirms the number by calling.
* **Quotes and survey dates inside this app** — they appear in the AIEC customer account after acceptance. Showing
  them here before acceptance needs new server functions (Phase 2).
* **Duplicate check at sending** — enquiries are encrypted, so the server cannot compare them; the office sees the
  duplicate warnings when reviewing.
* **Another phone** — tracking works on the phone that sent the enquiry. On a new phone the customer asks AIEC for a
  one-time login code (AIEC Elevator OS → "I have a login code from the office").
* **Answer lifetime** — AIEC's answer waits up to 3 days; the office can send it again from the enquiry screen.
* **Analytics** — only the source (`custapp`) is recorded with each enquiry.
