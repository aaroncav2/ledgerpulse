# Step-by-Step Guide: Publishing LedgerPulse to Google Play (GitHub `aaroncav2` + AdMob)

Everything you need is already structured inside `LedgerPulse_PlayStore_Kit.zip`. Follow these 7 steps in order.

---

## Step 1: Push the Repository & Host Your Privacy Policy on GitHub (`aaroncav2`)
1. Unzip `LedgerPulse_PlayStore_Kit.zip` into a local folder named `ledgerpulse`.
2. Create a new **public** repository on GitHub at `https://github.com/aaroncav2/ledgerpulse`.
3. Push the folder to GitHub:
   ```bash
   cd ledgerpulse
   git init
   git add .
   git commit -m "Initial LedgerPulse release"
   git branch -M main
   git remote add origin https://github.com/aaroncav2/ledgerpulse.git
   git push -u origin main
   ```
4. Enable **GitHub Pages** in your repo:
   - Go to **Settings → Pages → Build and deployment**.
   - Set **Source** to `Deploy from a branch`, **Branch** to `main`, and folder to `/docs`.
   - Click **Save**. Within 1–2 minutes your Privacy Policy will be live at:
     `https://aaroncav2.github.io/ledgerpulse/privacy-policy.html`

> **Tip for AdMob `app-ads.txt`:** AdMob checks the *root* of your developer domain (`https://aaroncav2.github.io/app-ads.txt`). Create a second tiny public repo named `aaroncav2.github.io`, drop your edited `app-ads.txt` (with your real `pub-XXXXXXXXXXXXXXXX` ID) into its root, and enable GitHub Pages on `main / (root)`.

---

## Step 2: Create Your App & Ad Units in Google AdMob
1. Sign in to [Google AdMob](https://admob.google.com/) → **Apps → Add App**.
2. Choose **Android** → **No, it's not listed on a supported app store yet** → Name it **LedgerPulse**.
3. Copy your **AdMob App ID** (`ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`).
4. Create **two** Ad Units under LedgerPulse:
   - **Banner** (name it `Bottom Banner`) → copy its Unit ID (`ca-app-pub-.../1111111111`).
   - **Interstitial** (name it `Export Interstitial`) → copy its Unit ID (`ca-app-pub-.../2222222222`).
5. Open `www/admob-bridge.js` and paste your two real Ad Unit IDs into `ADMOB_CONFIG`:
   - Keep `testing: true` while testing on your phone.
   - Change `testing: false` right before building your final Play Store `.aab`!

---

## Step 3: Wrap `www/index.html` into an Android Project with Capacitor
*(Requires [Node.js LTS](https://nodejs.org/) and [Android Studio](https://developer.android.com/studio) installed on your computer.)*

Run these commands inside your `ledgerpulse` folder:
```bash
npm install
npx cap add android
npx cap sync android
```

---

## Step 4: Add Your AdMob App ID & App Icon to Android
1. Open `android/app/src/main/AndroidManifest.xml` and add this `<meta-data>` tag inside `<application>...</application>` (using your real AdMob **App ID** with the `~` tilde):
   ```xml
   <meta-data
       android:name="com.google.android.gms.ads.APPLICATION_ID"
       android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY" />
   ```
2. Open the Android project in Android Studio:
   ```bash
   npx cap open android
   ```
3. Set your launcher icon in Android Studio:
   - Right-click `app` → **New → Image Asset**.
   - Set **Path** to `play-store/graphics/app-icon-512x512.png`, set background color to `#0B1222`, and click **Next → Finish**.
4. Test on an Android emulator or USB-connected phone (with `testing: true` in `www/admob-bridge.js`) to confirm:
   - The bottom AdMob test banner appears cleanly without overlapping the 4-tab bottom nav.
   - Exporting a CSV or Backup triggers the non-intrusive test interstitial (max once every 5 minutes).
   - **Important:** Never tap live production ads on your own device!

---

## Step 5: Build Your Signed Release Bundle (`.aab`)
1. In `www/admob-bridge.js`, switch `testing: false`, then run:
   ```bash
   npx cap sync android
   ```
2. In Android Studio: **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)**.
3. Click **Create new...** to generate a `.jks` upload keystore (save this file and password securely—Google Play requires it for all future updates!).
4. Choose **release** build variant and finish. Android Studio outputs:
   `android/app/release/app-release.aab`

---

## Step 6: Upload Assets & Listing to Google Play Console
1. Sign in to [Google Play Console](https://play.google.com/console) → **Create app**.
2. Fill in **Main store listing** using `play-store/store-listing.md`:
   - **App name:** `LedgerPulse: Ledgers & Finance`
   - **Short & Full descriptions:** copy-paste from `play-store/store-listing.md`
   - **App icon:** upload `play-store/graphics/app-icon-512x512.png`
   - **Feature graphic:** upload `play-store/graphics/feature-graphic-1024x500.png`
   - **Phone screenshots:** upload all 4 PNGs from `play-store/graphics/`
3. Complete **App content**:
   - **Privacy Policy:** `https://aaroncav2.github.io/ledgerpulse/privacy-policy.html`
   - **Ads:** Select `Yes, my app contains ads`
   - **Data Safety & Content Rating:** follow the exact answers in `play-store/store-listing.md`
   - **Developer Website:** `https://aaroncav2.github.io/ledgerpulse/`

---

## Step 7: Closed Testing → Production Release
1. Upload `app-release.aab` to **Testing → Closed testing** (for personal Play Console accounts created after Nov 2023, Google Play requires **12 testers opted in for 14 continuous days** before unlocking Production).
2. Once closed testing completes, promote the release to **Production** and submit for Google Play review.
3. After LedgerPulse goes live on Google Play, return to **AdMob → Apps → LedgerPulse → App settings** and link the published Play Store listing so live ads begin serving!
