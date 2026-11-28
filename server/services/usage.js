const admin = require("../firebase");

const MONTH_KEY = () =>
  new Date().toISOString().slice(0, 7); // "YYYY-MM"

// Adjust `vinylsCount` atomically when creating/deleting a vinyl.
async function incrementVinylCount(uid, delta) {
  const userRef = admin.firestore().collection("users").doc(uid);

  return admin.firestore().runTransaction(async (tx) => {
    const doc = await tx.get(userRef);
    const current = doc.exists ? doc.data().usage?.vinylsCount ?? 0 : 0;
    const next = current + delta;

    tx.set(
      userRef,
      { usage: { vinylsCount: next } },
      { merge: true }
    );
    return next;
  });
}

module.exports = { incrementVinylCount, MONTH_KEY };
