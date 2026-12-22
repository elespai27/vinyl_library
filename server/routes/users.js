const express = require("express");
const router = express.Router();
const admin = require("../firebase");
const {
  deleteUserFiles,
  deleteUserVinyls,
} = require("../services/accountCleanup");

// GET - Obtain user data (requires authentication)
router.get("/me", async (req, res) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userDoc = await admin.firestore().collection("users").doc(uid).get();

    if (process.env.NODE_ENV !== "production") {
      console.log("User lookup completed:", userDoc.exists);
    }

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ id: userDoc.id, ...userDoc.data() });
  } catch (error) {
    console.error("Error getting user:", error);
    res.status(500).json({ message: "Error server" });
  }
});

// POST - Create user (does not require authentication - for registration)
router.post("/", async (req, res) => {
  try {
    if (process.env.NODE_ENV !== "production") {
      console.log("User registration request received");
    }
    const { uid, email, username, profileImage, geolocation } = req.body;

    if (!uid || !email || !username) {
      return res
        .status(400)
        .json({ message: "UID, email and username are required" });
    }

    // Verify if the user already exists
    const existingUser = await admin
      .firestore()
      .collection("users")
      .doc(uid)
      .get();
    if (existingUser.exists) {
      return res.status(409).json({ message: "The user already exists" });
    }

    // Create user document in Firestore
    // const userData = {
    //   email,
    //   username,
    //   profileImage: profileImage || "",
    //   createdAt: admin.firestore.FieldValue.serverTimestamp(),
    //   updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    //   ...(geolocation !== undefined && { geolocation }),
    // };

    const userData = {
      email,
      username,
      profileImage: profileImage || "",
      plan: "free",
      usage: {
        vinylsCount: 0,
        geminiIdentifications: {
          month: "",
          count: 0,
        },
      },
      subscription: {
        status: "none",
        provider: null,
        externalId: null,
        currentPeriodEnd: null,
      },
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      ...(geolocation !== undefined && { geolocation }),
    };

    await admin.firestore().collection("users").doc(uid).set(userData);

    res.status(201).json({
      message: "User registered successfully",
      user: { id: uid, ...userData },
    });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Error server" });
  }
});

// POST - Save pushWeb token (requires authentication)
router.post("/push-token", async (req, res) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { token, platform } = req.body;

    if (!token || !["web", "android"].includes(platform)) {
      return res.status(400).json({ message: "Invalid token or platform" });
    }

    const userRef = admin.firestore().collection("users").doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    const updateData = {
      [`pushTokens.${platform}.token`]: token,
      [`pushTokens.${platform}.updatedAt`]:
        admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await userRef.update(updateData);

    res.json({ message: "Push token saved successfully" });
  } catch (error) {
    console.error("Error saving push token:", error);
    res.status(500).json({ message: "Error server" });
  }
});

// PUT - Update user (requires authentication)
router.put("/me", async (req, res) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const { username, profileImage, avatar, geolocation } = req.body;

    // Verify that the user exists
    const userRef = admin.firestore().collection("users").doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    // const updateData = {
    //   ...(username !== undefined && { username }),
    //   ...(profileImage !== undefined && { profileImage }),
    //   ...(avatar !== undefined && { avatar }),
    //   ...(geolocation !== undefined && { geolocation }),
    //   updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    // };

    const allowedFields = ["username", "profileImage", "avatar", "geolocation"];
    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    updateData.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await userRef.update(updateData);

    res.json({ message: "User updated successfully" });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Error server" });
  }
});

// DELETE - Delete user (requires authentication)
router.delete("/me", async (req, res) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userRef = admin.firestore().collection("users").doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    await deleteUserFiles(uid);
    await deleteUserVinyls(uid);
    await userRef.delete();
    await admin.auth().deleteUser(uid);

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Error server" });
  }
});

module.exports = router;
