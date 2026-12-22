const admin = require("../firebase");
const { getPlanLimits } = require("../config/plans");

const MONTH_KEY = () => new Date().toISOString().slice(0, 7); // UTC "YYYY-MM"

class LimitError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

// check the limit and increment the count in the same transaction.
async function reserveVinylSlot(uid) {
  const db = admin.firestore();
  const userRef = db.collection("users").doc(uid);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);
    if (!snap.exists) throw new LimitError("USER_NOT_FOUND", "User not found");

    const data = snap.data();
    const { maxVinyls } = getPlanLimits(data.plan);
    const current = data.usage?.vinylsCount;

    if (typeof current !== "number") {
      throw new LimitError("USAGE_NOT_INITIALIZED", "Usage counter missing");//need to review for the antique users that have not been initialized with the usage object, we need to initialize it in the user creation and also in the update of the plan.
    }
    if (maxVinyls === null || current >= maxVinyls) {
      throw new LimitError("VINYL_LIMIT_REACHED", "Vinyl limit reached");
    }

    tx.update(userRef, { "usage.vinylsCount": current + 1 });
    return current + 1;
  });
}

// for the case of a failed vinyl creation, we need to decrement the count.
async function releaseVinylSlot(uid) {
  const db = admin.firestore();
  const userRef = db.collection("users").doc(uid);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);
    if (!snap.exists) return 0;
    const next = Math.max(0, (snap.data().usage?.vinylsCount ?? 0) - 1);
    tx.update(userRef, { "usage.vinylsCount": next });
    return next;
  });
}

module.exports = { reserveVinylSlot, releaseVinylSlot, LimitError, MONTH_KEY };
