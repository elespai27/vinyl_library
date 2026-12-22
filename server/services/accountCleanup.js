const admin = require("../firebase");

async function deleteUserFiles(uid) {
  const bucket = admin.storage().bucket();
  await Promise.all([
    bucket.deleteFiles({ prefix: `vinyl-covers/${uid}/`, force: true }),
    bucket.deleteFiles({ prefix: `avatars/${uid}/`, force: true }),
  ]);
}

async function deleteUserVinyls(uid) {
  const db = admin.firestore();
  while (true) {
    const snap = await db
      .collection("vinyls")
      .where("uid", "==", uid)
      .limit(400)
      .get();
    if (snap.empty) break;
    const batch = db.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

module.exports = { deleteUserFiles, deleteUserVinyls };
