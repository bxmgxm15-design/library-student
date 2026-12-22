importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBIixgiK8cTSI1ltI6VrrM5nLcJIdno-nM",
  authDomain: "nurs-study.firebaseapp.com",
  projectId: "nurs-study",
  storageBucket: "nurs-study.firebasestorage.app",
  messagingSenderId: "644479134108",
  appId: "1:644479134108:web:af1359e12126b617fd8059"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'طلبة كلية التمريض';
  const options = {
    body: payload.notification?.body || 'لديك تحديث جديد في التطبيق',
    icon: './icon.png',
    dir: 'rtl',
    lang: 'ar'
  };
  self.registration.showNotification(title, options);
});
