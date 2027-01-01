# AIEC Elevator OS — Android app

The Android app is the same AIEC Elevator OS, opened full screen inside the phone app. Every update pushed to GitHub reaches every phone by itself; a new APK is needed only when this `android/` folder changes.

What the Android app adds to the web app:
- camera, microphone and GPS permissions (asked the first time they are needed);
- phone, WhatsApp, SMS, e-mail and Google Maps links open in their own apps;
- backup and company files are saved to **Downloads**; "Open file" works;
- **Print** makes a PDF (quotes, certificates, safety logs);
- the back button goes back inside the app (press twice on the first page to close);
- full screen, Marathi / Hindi / English messages;
- a copy of both looks is inside the APK: the very first open works without internet too. As soon as the internet answers, the live page is used, at the same address, so work done before stays;
- when Android closes the page part of the app (little memory), the page opens again by itself instead of the app shutting;
- it opens with the look used last (the first time with the new look). "Go back to the old look" on Me is remembered.

## 1. Get the APK (no computer setup needed)
1. Open the repository on GitHub → **Actions** → **android**.
2. Open the newest green run → at the bottom, **Artifacts**:
   - **AIEC-Elevator-OS-apk**: the app for people, signed with the company's own key. It is there once the key is set up, see [COMPANY-KEY.md](COMPANY-KEY.md).
   - **AIEC-Elevator-OS-TEST-apk**: only for trying. Its key is public, so do not give it to the team or to customers.
3. Unzip it: inside are the `.apk` file and `INSTALL.txt`.
4. To build again at any time: **Actions → android → Run workflow**.

## 2. Install it on a phone
1. Send the APK to the phone (WhatsApp to yourself, Google Drive or a cable).
2. Open it. Android asks to allow "Install unknown apps" for that app → allow → **Install**.
3. Open **AIEC Elevator OS**. Allow Camera, Location and Microphone when asked.

### If it says "App not installed"
1. **An older AIEC app with another key is already on the phone** (the usual cause). **Do not remove it at once: work that was not sent goes with it.**
   First follow step 4 of [COMPANY-KEY.md](COMPANY-KEY.md): send, save a backup, check in the office, and only then uninstall.
2. **The .zip was opened instead of the .apk.** Unzip first, then tap `AIEC-Elevator-OS.apk`.
3. **Play Protect blocked it** → **More details → Install anyway**.
4. **The download was cut off or the phone is full** → download again; keep at least 100 MB free.
5. A Play Store copy and a GitHub copy cannot replace each other (different keys): uninstall one before installing the other.

## 3. The company key and the Play Store
1. Make the company's own key and give it to GitHub: [COMPANY-KEY.md](COMPANY-KEY.md). One key serves this app and the customer app.
2. Run **Actions → android → Run workflow**. Download **AIEC-Elevator-OS-playstore** → upload the `.aab` file in Google Play Console (one-time $25 developer account).
3. Package name (permanent): `com.allindiaelevators.os`.

The key `android/aiec-test.jks` (password `aiectest`) is public in this repository on purpose, for test builds only.

## 4. Open in Android Studio (optional)
**File → Open** → choose this `android` folder → wait for Gradle → **Build → Build APK(s)**.

## Honest limits (need native work later)
- Alarms (trapped person, escalations) still ring only while the app is open or recently used. Ringing a closed phone needs Firebase Cloud Messaging plus the company server sending pushes.
- Screenshots are not blocked yet (`FLAG_SECURE`); the web app's name watermark still applies for outside companies.
- Joining the company and sending work need the internet; practice and work on the phone do not.
- Each build's number is the GitHub run number (shown as version `1.0.N` in Settings → Apps).
