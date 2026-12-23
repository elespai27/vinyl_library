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

function storagePathFromUrl(url) {
  try {
    const u = new URL(url);
    if (u.hostname !== "firebasestorage.googleapis.com") return null;
    const m = u.pathname.match(/\/o\/(.+)$/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}

async function deleteCoverByUrl(url, uid) {
  const path = storagePathFromUrl(url);
  if (!path || !path.startsWith(`vinyl-covers/${uid}/`)) return;
  await admin.storage().bucket().file(path).delete({ ignoreNotFound: true });
}

module.exports = { deleteUserFiles, deleteUserVinyls, deleteCoverByUrl };
