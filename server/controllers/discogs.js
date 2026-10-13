const express = require("express");
const axios = require("axios");
const router = express.Router();

const DISCOGS_TOKEN = process.env.DISCOGS_TOKEN;

router.get("/search", async (req, res) => {
  const { barcode, q } = req.query;
  if (!DISCOGS_TOKEN) {
    return res.status(500).json({ error: "discogs not configured" });
  }

  try {
    const params = {
      token: DISCOGS_TOKEN,
    };
    if (barcode) params.barcode = barcode;
    if (q) params.q = q;

    //Await axios.get is like fetch but with more functionalities and waits for the response
    const response = await axios.get(
      "https://api.discogs.com/database/search",
      { params },
    );

    const data = response.data;

    if (data.pagination?.urls) {
      for (const key of Object.keys(data.pagination.urls)) {
        const url = new URL(data.pagination.urls[key]);
        url.searchParams.delete("token");
        data.pagination.urls[key] = url.toString();
      }
    }

    res.json(data);
  } catch (error) {
    console.error("[discogs/search] request failed");
    res.status(error.response?.status || 500).json({
      error: "discogs request failed",
    });
  }
});

router.get("/release/:id", async (req, res) => {
  const { id } = req.params;
   if (!DISCOGS_TOKEN) {
    return res.status(500).json({ error: "discogs not configured" });
  }
  try {
    const response = await axios.get(`https://api.discogs.com/releases/${id}`, {
      params: {
        token: DISCOGS_TOKEN,
      },
    });

   res.json(response.data);
  } catch (error) {
    console.error("[discogs/release] request failed");
    res.status(error.response?.status || 500).json({
      error: "discogs request failed",
    });
  }
});

router.get("/price-suggestions/:id", async (req, res) => {
  const { id } = req.params;

  if (!DISCOGS_TOKEN) {
    return res.status(500).json({ error: "discogs not configured" });
  }

  try {
    const response = await axios.get(
      `https://api.discogs.com/marketplace/price_suggestions/${id}`,
      {
        params: {
          token: DISCOGS_TOKEN,
        },
      },
    );

    res.json(response.data);
  } catch (error) {
    console.error("[discogs/price-suggestions] request failed");
    res.status(error.response?.status || 500).json({
      error: "discogs request failed",
    });
  }
});
module.exports = router;
