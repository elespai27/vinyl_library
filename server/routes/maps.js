const express = require('express');
const axios = require('axios');
const router = express.Router();

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

router.get('/geocode', async (req, res) => {
  const address = req.query.address;
  if (!address) return res.status(400).json({ error: 'Address required' });
  try {
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/geocode/json',
      {
        params: {
          address,
          key: GOOGLE_MAPS_API_KEY,
        },
      }
    );
    const result = response.data.results?.[0];
    if (!result) {
      return res.status(404).json({ error: 'City not found' });
    }
    const { lat, lng } = result.geometry.location;
    const formattedAddress = result.formatted_address;
    res.json({ lat, lng, address: formattedAddress });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
