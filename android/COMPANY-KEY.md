# The company's own key for the Android app

**Why.** Android lets a phone replace an app only by one with the same key. The key `aiec-test.jks` and its password are public in this repository, so anybody could make a false "update" of an app that is signed with it, and that update could read the work saved on the phone. An app for the team or for customers therefore needs a private key that only the company has.

Until the key is set up, GitHub builds only **AIEC-Elevator-OS-TEST-apk**. Do not give that one to people.

## 1. Make the key, once
On a computer with Java (Android Studio has it), or in Google Cloud Shell in the browser:

    bash android/make-company-key.sh

It makes the key outside the repository and shows the password **once**. Write the password down.

- Save `aiec.jks` in **two** safe places, and the password in a third place.
- If the key or the password is lost, the installed apps can never be updated again: everybody would have to remove the app and install a new one.
- Never send either of them in a chat, by mail or to this repository. (`.gitignore` and the tests refuse key files.)

## 2. Give it to GitHub
**Settings → Secrets and variables → Actions → New repository secret**, four times:

| Name | Value |
|---|---|
| `AIEC_KEYSTORE_B64` | everything in the file `AIEC_KEYSTORE_B64.txt`, then delete that file |
| `AIEC_KEYSTORE_PASSWORD` | the password |
| `AIEC_KEY_ALIAS` | `aiec` |
| `AIEC_KEY_PASSWORD` | the same password |

## 3. Build
**Actions → android → Run workflow.** The green run now has **AIEC-Elevator-OS-apk** (for the phones) and **AIEC-Elevator-OS-playstore** (for the Play Store). The customer app works the same way: **Actions → android-customer**.
The build stops by itself when a secret is missing, when the password is wrong, or when the app would be signed with the test key.

## 4. Phones that already have the test app
Android refuses to put the new app over the test app, and **removing an app deletes the work saved in it**. For each phone, in this order:

1. Open the old app with internet. Wait until nothing waits to be sent.
2. **Me → Share data with other phones**: save a backup file outside the app.
3. In the office, check that the last work of this person has arrived.
4. Only now remove the old app and install the new one. Sign in and look at the last job.

Do the first phone completely before the next one. From then on every new build installs over the last one.
