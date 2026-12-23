const admin = require("../firebase");
const db = admin.firestore();
const { deleteCoverByUrl } = require("../services/accountCleanup");

// Create vinyl
exports.addVinyl = async (req, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ error: "Not authorized" });
    }

    const cleanData = { ...req.body };
    delete cleanData.id;
    cleanData.uid = uid;
    cleanData.createdAt = admin.firestore.FieldValue.serverTimestamp();
    cleanData.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    const ref = await db.collection("vinyls").add(cleanData);

    res.status(201).json({ id: ref.id, ...cleanData });
  } catch (error) {
    res.status(500).json({ error: "internal server error" });
  }
};

// Obtain all vinyls of a user authenticated
exports.getUserVinyls = async (req, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ error: "Not authorized" });
    }

    const snapshot = await db
      .collection("vinyls")
      .where("uid", "==", uid)
      .get();
    const vinyls = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    res.json(vinyls);
  } catch (error) {
    res.status(500).json({ error: "internal server error" });
  }
};

// Obtain vinyl by ID
exports.getVinylById = async (req, res) => {
  try {
    const uid = req.user?.uid;
    const { id } = req.params;

    if (!uid) {
      return res.status(401).json({ error: "Not authorized" });
    }

    const docSnap = await db.collection("vinyls").doc(id).get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Vinyl not found" });
    }

    const vinyl = docSnap.data();

    if (vinyl.uid !== uid) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.json({ id: docSnap.id, ...vinyl });
  } catch (error) {
    res.status(500).json({ error: "internal server error" });
  }
};

// Update vinyl
exports.updateVinyl = async (req, res) => {
  try {
    const uid = req.user?.uid;
    const { id } = req.params;

    if (!uid) {
      return res.status(401).json({ error: "Not authorized" });
    }

    const docRef = db.collection("vinyls").doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Vinyl not found" });
    }

    const existingVinyl = docSnap.data();

    if (existingVinyl.uid !== uid) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const cleanData = { ...req.body };
    delete cleanData.id;
    delete cleanData.uid;
    cleanData.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await docRef.update(cleanData);

    res.json({ id, ...existingVinyl, ...cleanData });
  } catch (error) {
    res.status(500).json({ error: "internal server error" });
  }
};

// Delete vinyl
exports.deleteVinyl = async (req, res) => {
  try {
    const uid = req.user?.uid;
    const { id } = req.params;

    if (!uid) {
      return res.status(401).json({ error: "Not authorized" });
    }

    const docRef = db.collection("vinyls").doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Vinyl not found" });
    }

    const vinyl = docSnap.data();

    if (vinyl.uid !== uid) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await docRef.delete();
    if (vinyl.coverUrl) {
      try {
        await deleteCoverByUrl(vinyl.coverUrl, uid);
      } catch (e) {
        console.error("[deleteVinyl] cover cleanup failed");
      }
    }

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "internal server error" });
  }
};
