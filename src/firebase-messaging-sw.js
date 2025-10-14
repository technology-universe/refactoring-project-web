importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');
// --- Thay phần này bằng firebase config thật của bạn ---
const firebaseConfig = {
    apiKey: "AIzaSyAQ57K7feJ_YvcOL7geOw5h8WS8p3dpZK4",
    authDomain: "web-push-02-66a23.firebaseapp.com",
    projectId: "web-push-02-66a23",
    storageBucket: "web-push-02-66a23.firebasestorage.app",
    messagingSenderId: "1026753509395",
    appId: "1:1026753509395:web:d5c91d37dfec6f9b8ea7e6",
    measurementId: "G-E10LC96Z9B",
    vapidKey: "BO6zoxcAkjykN_4_3MccUKwZyFenGbY7e8BpQAq8Rw9yk2cxjfZM1ZPPFx_ILNzGkvM_16-il4zDIxito__aHcU"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.setBackgroundMessageHandler(function (payload) {
    // payload.data hoặc payload.notification
    // const data = payload.data || {};
    // const title = payload.notification?.title || data.title || 'Background Message';
    // const options = {
    //     body: payload.notification?.body || data.body || '',
    //     icon: '/assets/icons/icon-192x192.png'
    // };
    // return self.registration.showNotification(title, options);
    console.log(payload);
});
