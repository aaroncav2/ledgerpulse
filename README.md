# LedgerPulse

Offline-first personal & business **Ledgers, Finance Ratios, Financial Statements, Cash Budgets, and Project Tools** packaged for Android with Capacitor and Google AdMob.

## Repository Structure
- `www/index.html` — Self-contained LedgerPulse web application
- `www/admob-bridge.js` — Native Android AdMob bottom banner + non-intrusive 5-minute cooldown interstitial bridge
- `docs/privacy-policy.html` — Google Play Privacy Policy (host via GitHub Pages)
- `docs/app-ads.txt` — AdMob `app-ads.txt` verification template
- `play-store/store-listing.md` — Copy-paste Google Play Console metadata & Data Safety answers
- `play-store/PUBLISHING_GUIDE.md` — End-to-end publishing walkthrough
- `play-store/graphics/` — 512×512 app icon, 1024×500 feature graphic, and 1080×1920 phone screenshots

## Quick Android Build
```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```
See `play-store/PUBLISHING_GUIDE.md` for full AdMob + Play Console release instructions.
