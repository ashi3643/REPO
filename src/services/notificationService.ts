export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notifications.');
    return false;
  }
  
  let permission = Notification.permission;
  if (permission !== 'granted') {
    permission = await Notification.requestPermission();
  }
  
  return permission === 'granted';
}

export async function sendLocalNotification(title: string, body: string) {
  if (!('Notification' in window)) return;

  if (Notification.permission === 'granted') {
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(title, {
          body,
          icon: '/favicon.svg',
          vibrate: [200, 100, 200, 100, 200],
          requireInteraction: true,
        } as any);
      } else {
        new Notification(title, { body });
      }
    } catch (e) {
      console.error('Failed to send notification via Service Worker', e);
      new Notification(title, { body });
    }
  }
}
