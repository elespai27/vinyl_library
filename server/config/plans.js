// Plan limits. Only the backend enforces them; the client merely displays them.
module.exports = {
  free: {
    maxVinyls: 20,
    geminiPerMonth: 5,
  },
  premium: {
    maxVinyls: null,      // pending to define after estimating Firestore/Storage costs
    geminiPerMonth: 50,   // initial proposal, pending to confirm prices
  },
};
