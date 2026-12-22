// Plan limits. Only the backend enforces them; the client merely displays them.
const PLANS = Object.freeze({
  free: Object.freeze({ maxVinyls: 20, geminiPerMonth: 5 }),
  premium: Object.freeze({
    maxVinyls: 1000,     // provisional: review and confirm with the team
    geminiPerMonth: 50,  // initial porposal: to rewview for confirm the prices 
  }),
});

const DEFAULT_PLAN = "free";

function getPlanLimits(plan) {
  return PLANS[plan] ?? PLANS[DEFAULT_PLAN];
}

module.exports = { PLANS, DEFAULT_PLAN, getPlanLimits };
