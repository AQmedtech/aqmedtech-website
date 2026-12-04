import { supabase } from './supabase';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://zrjdorsiftyqyhqwpqql.supabase.co';
const PUSH_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/send-push`;

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js');
    return reg;
  } catch (err) {
    console.error('SW registration failed:', err);
    return null;
  }
}

export async function subscribeToPushNotifications() {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    return { ok: false, reason: 'unsupported' };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return { ok: false, reason: 'denied' };
  }

  const registration = (await navigator.serviceWorker.ready) || (await registerServiceWorker());
  if (!registration) {
    return { ok: false, reason: 'sw_error' };
  }

  const res = await fetch(PUSH_FUNCTION_URL, { method: 'GET' });
  if (!res.ok) {
    return { ok: false, reason: 'vapid_error' };
  }
  const { publicKey } = await res.json();
  if (!publicKey) {
    return { ok: false, reason: 'missing_key' };
  }

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const json = subscription.toJSON();
  const { error } = await supabase.from('push_subscriptions').insert({
    endpoint: json.endpoint,
    p256dh: json.keys?.p256dh || '',
    auth: json.keys?.auth || '',
    user_agent: navigator.userAgent.slice(0, 200),
  });

  // Ignore duplicate endpoint error (23505)
  if (error && error.code !== '23505') {
    console.error('Failed to save subscription:', error);
  }

  try {
    localStorage.setItem('aqmt_push_subscribed', 'true');
  } catch (e) {}

  return { ok: true };
}

export async function sendAdminPushNotification({ title, body, url = '/', tag = 'aqmedtech-update' }) {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) return null;

    const res = await fetch(PUSH_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, body, url, tag }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}
