# The new look

The same app with a new face: 3D people, rooms and lifts, one big button for the next step, a sky that follows the clock.
It works with the same saved data, the same PIN and the same office server as the app one folder up.

- New look: https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/new/
- App as before: https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/AIEC-Elevator-OS.html

Everybody can change between the two at any time: **Me, "Try the new look"** in the app as before, and **Me, "Go back to the old look"** here. Nothing is lost.
Both start at 75% screen size (Me, Settings, Screen size); each remembers its own.

## What is here

| | |
|---|---|
| `index.html`, `sw.js`, `manifest.webmanifest`, `img/`, `font/`, icons | what a phone loads. Made by the script below, do not change by hand |
| `source/src/` | the new look itself: words in three languages, style, pages |
| `source/pictures/` | the scripts that draw every person, room, cabin and thing (Blender) |
| `source/checks/` | the checks |

The new look is a layer over `AIEC-Elevator-OS.html`. Rules, prices, records and the server address are not changed by it.

## The first page

The same places for everybody, from the owner to the customer (`source/src/js/23-home.js`, the customer's part in `07-customer.js`):

1. **Do this now.** One card, one big button. Somebody's own papers never stand in front of a lift. When somebody else must
   act, the card says who.
2. **Four buttons** for what this person wants to do. The last one is the phone. A customer has: when ready, photos, problem, ask.
3. **After this.** Two lines and "See all".
4. **My lifts,** each with its picture and the person who has it now. The office reads four numbers on top: lifts, late, at
   work today, money to collect. Each number opens the list it was counted from.

Everything else from the page before stands in "More". A new company finds its first steps in the
big card: the team, the phone number, the first customer. Each one goes away when it is done, and with the first
lift in the app an open step is only a line.

## The easy door

A new person gives a name and a number, and nothing else. The office sees one card with one button to call, and one
"yes" makes the WhatsApp link that brings the person in with a PIN typed once.

- **The public number.** Put the 10 digits in `office` in `server.json` one folder up. Everybody can see that number.
  Without it the WhatsApp buttons stay hidden and everything else works.
- **Office phones first.** The short requests need version 120 or newer. Open the app once on every office phone after an
  update: an older version passes over a short request without showing it.
- **The link picture** is `source/src/release/share.jpg`.
- **Another web address later.** Phones keep their work under the address they opened. Move before many people are inside,
  and change the address in `source/src/changes.mjs` (the app address and the link picture) and in `APP_URL` of the app.

## When the app one folder up changes

```
node new/source/release.mjs
```

This makes the folder again from the app of today. If a place in the app that the new look needs has moved, the script
stops and says which one; nothing half-made is left behind. Until it is made again, the new look stays on the version
before, and **Me** tells the office so.

## Checks

```
npm ci && npx playwright install chromium     (once)
node new/source/checks/run.mjs                 (about 10 minutes)
```

`AIEC_SHIFT_DAYS=0.5 AIEC_TZ=Asia/Kolkata node new/source/checks/home.cjs team en` runs a check as if it were twelve hours later on a phone in India: the first page must be right at night and on a Sunday too.

They take one lift from the first visit to the handover as ten people would, bring two new people through the easy door, press every button
and number on the first page of every person, measure that every word there can be read in the dark look, open every page for every
kind of person, and try it without internet, on a slow network, after an update and after the folder was deleted. They run on every pull request
and every push to `main` (job `newlook` in `.github/workflows/test.yml`).

## To take the new look away

Delete the folder `new`. A phone that used it goes back to the app one folder up by itself at the next start with
internet, with all its work.
