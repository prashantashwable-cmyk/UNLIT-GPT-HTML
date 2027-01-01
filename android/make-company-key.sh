#!/usr/bin/env bash
# Makes the company's own key for the Android apps, once. The key never goes into this repository: see COMPANY-KEY.md.
# Needs Java (it comes with Android Studio; Google Cloud Shell in the browser has it too).
#   bash make-company-key.sh [folder]        (without a folder: aiec-company-key in your home folder)
set -euo pipefail
OUT=${1:-$HOME/aiec-company-key}
command -v keytool > /dev/null || { echo "Java is missing: 'keytool' was not found."; exit 1; }
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
if git -C "$OUT" rev-parse --is-inside-work-tree > /dev/null 2>&1; then echo "This folder belongs to a code repository. The key must not stand there: choose another folder."; exit 1; fi
if [ -e "$OUT/aiec.jks" ]; then echo "There is already a key in $OUT. It was not touched: a second key cannot update the apps made with the first one."; exit 1; fi
umask 077
export AIEC_PW; AIEC_PW=$(LC_ALL=C tr -dc 'A-HJ-NP-Za-km-z2-9' < <(head -c 4096 /dev/urandom) | cut -c1-24)
[ ${#AIEC_PW} -eq 24 ] || { echo "No password could be made."; exit 1; }
keytool -genkeypair -keystore "$OUT/aiec.jks" -storetype PKCS12 -alias aiec -keyalg RSA -keysize 3072 -validity 12000 -storepass:env AIEC_PW -keypass:env AIEC_PW -dname "CN=All India Elevators Company, C=IN" > /dev/null 2>&1
base64 < "$OUT/aiec.jks" | tr -d '\n' > "$OUT/AIEC_KEYSTORE_B64.txt"
cat <<TXT

The company key is made.

1. WRITE THE PASSWORD DOWN NOW. It is shown only this once:

       $AIEC_PW

2. Save the file  $OUT/aiec.jks  in two safe places (for example a USB stick in the office locker and a private cloud folder).
   Keep the password somewhere else, not beside the file.
3. Put these four secrets into GitHub (Settings > Secrets and variables > Actions > New repository secret):

       AIEC_KEYSTORE_B64         everything in  $OUT/AIEC_KEYSTORE_B64.txt
       AIEC_KEYSTORE_PASSWORD    the password above
       AIEC_KEY_ALIAS            aiec
       AIEC_KEY_PASSWORD         the same password

4. Then delete AIEC_KEYSTORE_B64.txt. Never send the key or the password in a chat or by mail.
TXT
