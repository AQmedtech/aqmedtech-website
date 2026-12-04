import React from 'react';
import { registerServiceWorker, subscribeToPushNotifications } from '../lib/pwaPush';

export const InstallAndAlertsBar = () => {
  const [deferredPrompt, setDeferredPrompt] = React.useState(null);
  const [isIos, setIsIos] = React.useState(false);
  const [showIosTip, setShowIosTip] = React.useState(false);
  const [isStandalone, setIsStandalone] = React.useState(false);
  const [pushStatus, setPushStatus] = React.useState('idle'); // idle | loading | subscribed | unsupported | denied
  const [dismissed, setDismissed] = React.useState(() => {
    try {
      return sessionStorage.getItem('aqmt_pwa_bar_dismissed') === 'true';
    } catch (e) {
      return false;
    }
  });

  React.useEffect(() => {
    registerServiceWorker();

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua) && !window.MSStream;
    setIsIos(iosDevice);

    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPushStatus('unsupported');
    } else if (Notification.permission === 'granted') {
      setPushStatus('subscribed');
    } else if (Notification.permission === 'denied') {
      setPushStatus('denied');
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else if (isIos) {
      setShowIosTip((prev) => !prev);
    }
  };

  const handleEnableAlerts = async () => {
    setPushStatus('loading');
    const result = await subscribeToPushNotifications();
    if (result.ok) {
      setPushStatus('subscribed');
    } else if (result.reason === 'denied') {
      setPushStatus('denied');
    } else {
      setPushStatus('idle');
    }
  };

  const canInstall = !isStandalone && (Boolean(deferredPrompt) || isIos);
  const canSubscribe = pushStatus === 'idle' || pushStatus === 'loading';

  if (dismissed || (!canInstall && !canSubscribe && !showIosTip)) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-4 sm:left-6 z-40 max-w-xs sm:max-w-sm">
      {showIosTip && (
        <div className="mb-2 p-3 rounded-2xl bg-slate-900 text-white text-xs shadow-2xl border border-slate-700">
          <p className="font-bold text-teal-400 mb-1">Install AQMedTech on iPhone / iPad:</p>
          <p className="text-slate-200 leading-relaxed">
            Tap the <strong>Share</strong> icon (⎙) at the bottom of Safari, then tap <strong>Add to Home Screen</strong>.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 bg-slate-900/95 backdrop-blur border border-slate-700/80 p-2 rounded-2xl shadow-2xl">
        {canInstall && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow"
          >
            <span>📲</span>
            <span>Install App</span>
          </button>
        )}

        {canSubscribe && (
          <button
            type="button"
            disabled={pushStatus === 'loading'}
            onClick={handleEnableAlerts}
            className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow"
          >
            <span>🔔</span>
            <span>{pushStatus === 'loading' ? 'Enabling...' : 'Get News & Ad Alerts'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            try {
              sessionStorage.setItem('aqmt_pwa_bar_dismissed', 'true');
            } catch (e) {}
          }}
          aria-label="Dismiss"
          className="px-2 py-1.5 text-slate-400 hover:text-white text-xs font-bold"
        >
          ✕
        </button>
      </div>
    </div>
  );
};
