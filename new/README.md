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
node new/source/checks/run.mjs                 (about 7 minutes)
```

They take one lift from the first visit to the handover as ten people would, open every page for every kind of person, and
try it without internet, on a slow network, after an update and after the folder was deleted. They run on every pull request
and every push to `main` (job `newlook` in `.github/workflows/test.yml`).

## To take the new look away

Delete the folder `new`. A phone that used it goes back to the app one folder up by itself at the next start with
internet, with all its work.
