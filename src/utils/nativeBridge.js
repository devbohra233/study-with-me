import { Capacitor } from '@capacitor/core';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';

export const isNative = () => Capacitor.isNativePlatform();

export async function initNativeApp() {
  if (!isNative()) return;

  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0B0D12' });
    await StatusBar.setOverlaysWebView({ overlay: true });
  } catch {}

  try {
    await SplashScreen.hide();
  } catch {}
}

export async function setImmersiveMode(enabled) {
  if (!isNative()) return;
  try {
    if (enabled) {
      await StatusBar.hide();
    } else {
      await StatusBar.show();
    }
  } catch {}
}

export async function setScreenKeepAwake(keepAwake) {
  if (!isNative()) return;
  try {
    if (keepAwake) {
      await KeepAwake.keepAwake();
    } else {
      await KeepAwake.allowSleep();
    }
  } catch {}
}

export async function requestNativeNotificationPermission() {
  if (!isNative()) {
    if ('Notification' in window && Notification.permission === 'default') {
      return (await Notification.requestPermission()) === 'granted';
    }
    return 'Notification' in window && Notification.permission === 'granted';
  }

  try {
    const localPerm = await LocalNotifications.requestPermissions();
    try {
      const pushPerm = await PushNotifications.requestPermissions();
      if (pushPerm.receive === 'granted') {
        await PushNotifications.register();
      }
    } catch {}
    return localPerm.display === 'granted';
  } catch {
    return false;
  }
}

export async function notifySessionComplete(title, body) {
  if (isNative()) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Date.now() % 2147483647,
            title,
            body,
            schedule: { at: new Date(Date.now() + 200) },
          },
        ],
      });
      return;
    } catch {}
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}
