const express = require("express");
const { scrapeSearch } = require("./service/search");
const { scrapeVideo } = require("./service/video");
const { scrapeLatest } = require("./service/latest");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/api/search", async (req, res) => {
  try {
    const query = req.query.q || "a";
    const page = parseInt(req.query.page) || 1;

    const result = await scrapeSearch(query, page);
    return res.json(result);

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

app.get("/api/video/:id", async (req, res) => {
  try {
    const videoId = req.params.id;
    const result = await scrapeVideo(videoId);
    return res.json(result);

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

app.get("/api/latest", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await scrapeLatest(page);
    return res.json(result);
    
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
