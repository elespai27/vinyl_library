// server/routes/notifications.js
const express = require('express');
const admin = require('../firebase');
const router = express.Router();

router.post('/send', async (req, res) => {
  const { token, title, body } = req.body;

  if (!token || !title || !body) {
    return res.status(400).json({ error: 'token, title, body required' });
  }

  try {
    const message = {
      notification: { title, body },
      token,
    };

    const response = await admin.messaging().send(message);
    res.json({ success: true, response });
  } catch (error) {
    console.error('FCM send error:', error.code, error.message);
    res.status(500).json({
      error: error.message,
      code: error.code,
    });
  }
});
module.exports = router;
