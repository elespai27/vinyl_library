importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyCVdiz-B0kfjXQQkSFcpxn9sswEUsVz1as",
  authDomain: "vinyllibrary.app",
  projectId: "vinyl-library-7b7c5",
  storageBucket: "vinyl-library-7b7c5.appspot.com",
  messagingSenderId: "91528022194",
  appId: "1:91528022194:web:ce87d371671b364ee6a1ab",
  measurementId: "G-PQCNDX703X",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Background message received:",
    payload,
  );

  const notificationTitle = payload.notification?.title || "Vinyl Library";
  const notificationOptions = {
    body: payload.notification?.body || "You have a new notification",
    icon: "/assets/icon/logo192x192.png",
    data: payload.data || {},
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = event.notification?.data?.link || "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.navigate(targetUrl);
            return client.focus();
          }
        }

        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      }),
  );
});
