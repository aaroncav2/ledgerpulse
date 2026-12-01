/**
 * LedgerPulse Native Android Bridge (Capacitor)
 * 1. AdMob: Bottom Adaptive Banner + non-intrusive 5-minute cooldown Interstitial after exports.
 * 2. Native File Export: Uses @capacitor/filesystem + @capacitor/share so JSON backups and CSV
 *    exports work reliably on Android 10-16 (where WebView blocks <a download> blob URLs).
 */
(function () {
  'use strict';

  const ADMOB_CONFIG = {
    testing: false,
    bannerAdId: 'ca-app-pub-3803404376404349/1610902351',
    interstitialAdId: 'ca-app-pub-3803404376404349/6974909673',
    interstitialCooldownMs: 5 * 60 * 1000
  };

  let lastInterstitialAt = 0;
  let interstitialReady = false;

  function plugins() {
    return (window.Capacitor && window.Capacitor.Plugins) || {};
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
    const { AdMob } = plugins();
    if (!AdMob) return;
    try {
      await AdMob.initialize({ initializeForTesting: ADMOB_CONFIG.testing });
      await AdMob.showBanner({
        adId: ADMOB_CONFIG.bannerAdId,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: ADMOB_CONFIG.testing
      });
      document.body.classList.add('has-native-banner');
      await preloadInterstitial(AdMob);
    } catch (err) {
      console.debug('AdMob init error:', err);
    }
  }

  window.LedgerPulseAdMob = {
    async maybeShowInterstitial(reason) {
      const { AdMob } = plugins();
      if (!AdMob || !interstitialReady) return false;
      const now = Date.now();
      if (now - lastInterstitialAt < ADMOB_CONFIG.interstitialCooldownMs) return false;

      lastInterstitialAt = now;
      interstitialReady = false;
      try {
        await AdMob.showInterstitial();
      } catch (err) {
        console.debug('AdMob interstitial skipped:', reason, err);
      } finally {
        setTimeout(() => preloadInterstitial(AdMob), 1500);
      }
      return true;
    }
  };

  window.LedgerPulseNative = {
    isNativeExportAvailable() {
      const p = plugins();
      return Boolean(p.Filesystem && p.Share);
    },
    async saveAndShareFile(content, filename) {
      const { Filesystem, Share } = plugins();
      if (!Filesystem) return false;

      // Also attempt to save a copy in Documents/LedgerPulse (best-effort)
      let savedToDocs = false;
      try {
        await Filesystem.writeFile({
          path: 'LedgerPulse/' + filename,
          data: content,
          directory: 'DOCUMENTS',
          encoding: 'utf8',
          recursive: true
        });
        savedToDocs = true;
      } catch (docErr) {
        console.debug('Documents write skipped:', docErr);
      }

      // Always write to CACHE and open native Android Share sheet so user can save to Drive/Downloads/Email
      const cached = await Filesystem.writeFile({
        path: filename,
        data: content,
        directory: 'CACHE',
        encoding: 'utf8'
      });

      if (Share && cached && cached.uri) {
        await Share.share({
          title: filename,
          text: 'LedgerPulse export: ' + filename,
          url: cached.uri,
          dialogTitle: 'Save or share ' + filename
        });
        return { savedToDocs, shared: true };
      }
      return { savedToDocs, shared: false };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdMob);
  } else {
    initAdMob();
  }
})();
