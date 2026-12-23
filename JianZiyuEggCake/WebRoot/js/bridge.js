// ============================================================================
// 《簡梓育雞蛋糕》 Native iOS Bridge (CoreHaptics + Persistent Save Vault + Share)
// ============================================================================
(function () {
  'use strict';

  const hasWKBridge = () =>
    Boolean(
      window.webkit &&
      window.webkit.messageHandlers &&
      window.webkit.messageHandlers.jianziyu
    );

  function postNative(action, payload = {}) {
    if (hasWKBridge()) {
      try {
        window.webkit.messageHandlers.jianziyu.postMessage({
          action,
          ...payload
        });
        return true;
      } catch (err) {
        console.warn('[NativeBridge] postMessage failed:', err);
      }
    }
    return false;
  }

  const NativeBridge = {
    isNativeIOS() {
      return hasWKBridge();
    },

    // Tactile haptic feedback mapped to iOS CoreHaptics / UIFeedbackGenerator
    haptic(style = 'light') {
      if (window.GameState && window.GameState.settings && !window.GameState.settings.haptics) {
        return;
      }
      if (postNative('haptic', { style })) {
        return;
      }
      // Fallback Web Vibration API where supported
      if (navigator.vibrate) {
        const patterns = {
          pour: [10],
          filling: [14],
          flipGood: [18],
          flipPerfect: [15, 25, 22],
          harvest: [16],
          serve: [12, 20, 15],
          coin: [10],
          burn: [45, 30, 45],
          fever: [20, 25, 20, 25, 35],
          gacha: [12, 18, 12, 18, 40],
          error: [35, 25, 35],
          light: [8],
          medium: [15],
          heavy: [28]
        };
        try {
          navigator.vibrate(patterns[style] || [10]);
        } catch (_) {}
      }
    },

    // Persist JSON save both to localStorage and native iOS Application Support
    saveGame(saveObject) {
      const serialized = JSON.stringify(saveObject);
      try {
        localStorage.setItem('jianziyu_eggcake_save_v1', serialized);
      } catch (e) {
        console.warn('[NativeBridge] localStorage write warning:', e);
      }
      postNative('saveGame', { data: serialized });
    },

    // Request native save vault payload on boot (native calls window.__onNativeSaveLoaded)
    requestNativeLoad() {
      postNative('loadGame', {});
    },

    // Export commemorative stall poster image via iOS Share Sheet or browser download
    sharePoster(dataUrl, filename = '簡梓育雞蛋糕_榮譽戰績卡.png', shareText = '') {
      if (postNative('sharePoster', { dataUrl, filename, shareText })) {
        return;
      }
      // Web / desktop preview fallback: download PNG directly or Web Share API
      try {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (err) {
        console.warn('[NativeBridge] download fallback error:', err);
      }
    }
  };

  window.__onNativeSaveFromBase64 = function (b64) {
    try {
      const jsonStr = decodeURIComponent(escape(atob(b64)));
      if (typeof window.__onNativeSaveLoaded === 'function') {
        window.__onNativeSaveLoaded(jsonStr);
      }
    } catch (err) {
      console.warn('[NativeBridge] base64 decode warning:', err);
    }
  };

  window.NativeBridge = NativeBridge;
})();
