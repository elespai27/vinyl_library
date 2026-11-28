// const admin = require('firebase-admin');

// let serviceAccount;

// if (process.env.NODE_ENV === 'production') {
//   if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
//     throw new Error('FIREBASE_SERVICE_ACCOUNT is required in production');
//   }
//   serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
// } else {
//   serviceAccount = require('./vinyl-library-7b7c5-93863a7b4948.json');
// }

// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert(serviceAccount),
//     databaseURL: 'https://vinyl-library-default-rtdb.firebaseio.com',
//     storageBucket: 'vinyl-library-7b7c5.firebasestorage.app',
//   });
// }

// module.exports = admin;

const admin = require('firebase-admin');

let serviceAccount;

if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
  throw new Error(
    'FIREBASE_SERVICE_ACCOUNT is required. Add the service-account JSON to server/.env'
  );
}

try {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} catch (error) {
  throw new Error(
    'FIREBASE_SERVICE_ACCOUNT is not valid JSON. Check server/.env formatting.'
  );
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://vinyl-library-default-rtdb.firebaseio.com',
    storageBucket: 'vinyl-library-7b7c5.firebasestorage.app',
  });
}

module.exports = admin;
