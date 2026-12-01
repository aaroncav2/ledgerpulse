/**
 * LedgerPulse Native AdMob Bridge (Capacitor Android)
 * - Shows a single Adaptive Banner at the bottom of the screen.
 * - Preloads a non-intrusive Interstitial with a strict 5-minute cooldown,
 *   triggered only after completed CSV or Backup JSON exports.
 * - Does nothing when opened in a regular web browser.
 */
(function () {
  'use strict';

  // TODO BEFORE RELEASE:
  // 1. Replace the two test Ad Unit IDs below with your real AdMob Android Unit IDs.
  // 2. Set testing: false when building your production Google Play release (.aab).
const ADMOB_CONFIG = {
  testing: false,
  bannerAdId: 'ca-app-pub-3803404376404349/1610902351',
  interstitialAdId: 'ca-app-pub-3803404376404349/6974909673',
  interstitialCooldownMs: 5 * 60 * 1000
};

  let lastInterstitialAt = 0;
  let interstitialReady = false;

  function getAdMobPlugin() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  }

  async function preloadInterstitial(AdMob) {
    try {
      await AdMob.prepareInterstitial({
        adId: ADMOB_CONFIG.interstitialAdId,
        isTesting: ADMOB_CONFIG.testing
      });
      interstitialReady = true;
    } catch (err) {
      interstitialReady = false;
      console.debug('AdMob interstitial preload skipped:', err);
    }
  }

  async function initAdMob() {
    const AdMob = getAdMobPlugin();
    if (!AdMob) return; // Running in browser preview

    try {
      await AdMob.initialize({
        initializeForTesting: ADMOB_CONFIG.testing
      });

      // Bottom Adaptive Banner (non-intrusive, docked at screen bottom)
      await AdMob.showBanner({
        adId: ADMOB_CONFIG.bannerAdId,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: ADMOB_CONFIG.testing
      });
      document.body.classList.add('has-native-banner');

      // Preload non-intrusive interstitial for natural export milestones
      await preloadInterstitial(AdMob);
    } catch (err) {
      console.debug('AdMob init error:', err);
    }
  }

  window.LedgerPulseAdMob = {
    async maybeShowInterstitial(reason) {
      const AdMob = getAdMobPlugin();
      if (!AdMob || !interstitialReady) return false;
      const now = Date.now();
      if (now - lastInterstitialAt < ADMOB_CONFIG.interstitialCooldownMs) return false;

      lastInterstitialAt = now;
      interstitialReady = false;
      try {
        await AdMob.showInterstitial();
      } catch (err) {
        console.debug('AdMob interstitial display skipped:', reason, err);
      } finally {
        setTimeout(() => preloadInterstitial(AdMob), 1500);
      }
      return true;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdMob);
  } else {
    initAdMob();
  }
})();
