require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const admin = require("../firebase");

const APPLY = process.argv.includes("--apply");

async function main() {
  const db = admin.firestore();
  const users = await db.collection("users").get();
  let changed = 0;

  for (const doc of users.docs) {
    const data = doc.data();
    const hasPlan = typeof data.plan === "string";
    const hasCount = typeof data.usage?.vinylsCount === "number";
    if (hasPlan && hasCount) continue;

    const agg = await db
      .collection("vinyls")
      .where("uid", "==", doc.id)
      .count()
      .get();
    const count = agg.data().count;

    const update = {};
    if (!hasPlan) update.plan = "free";
    if (!hasCount) update["usage.vinylsCount"] = count;

    console.log(doc.id, JSON.stringify(update), count > 20 ? "OVER FREE LIMIT" : "");
    if (APPLY) await doc.ref.update(update);
    changed++;
  }

  console.log(`${APPLY ? "Updated" : "Would update"} ${changed} users`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
