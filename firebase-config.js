// Konfigurace webové aplikace z Firebase konzole (projekt geografie-kurz, Project settings → Your apps → kurz).
// Je veřejná záměrně: data chrání pravidla Firestore (každý účet čte a píše jen svůj dokument users/{uid}).
// Když je tu null, kurz běží bez přihlášení a pokrok zůstává jen v prohlížeči.
window.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCeDC76Bx1xAA-p1AOFVPDo2AucGyzqhAg',
  authDomain: 'geografie-kurz.firebaseapp.com',
  projectId: 'geografie-kurz',
  storageBucket: 'geografie-kurz.firebasestorage.app',
  messagingSenderId: '88379525411',
  appId: '1:88379525411:web:88c78c80caa6456697a496',
};
