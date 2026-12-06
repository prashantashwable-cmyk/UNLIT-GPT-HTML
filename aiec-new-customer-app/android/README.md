# AIEC Lift Customer — Android app

A small Android shell around the live customer web app
(`https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/aiec-new-customer-app/`). It is a copy of the AIEC Elevator OS
wrapper (`/android`) with its own package (`com.allindiaelevators.customer`) and name, so both apps can sit on one phone.

* **Build:** GitHub → Actions → **android-customer** → Run workflow (it also runs on every change to this folder).
  Download **AIEC-Lift-Customer-apk** from the run page, unzip, install `AIEC-Lift-Customer.apk`.
* **Signing:** test builds use the committed test key (`aiec-test.jks`), so each build installs over the last one.
  A Play Store build is made only when the company's own key is added as GitHub secrets
  (`AIEC_KEYSTORE_B64`, `AIEC_KEYSTORE_PASSWORD`, `AIEC_KEY_ALIAS`, `AIEC_KEY_PASSWORD`).
* **Account handover:** pages under `/UNLIT-GPT-HTML/` stay inside the app, so "Open my AIEC customer account" opens
  AIEC Elevator OS in the same app with the customer already signed in.
