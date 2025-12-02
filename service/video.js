const axios = require("axios");
const cheerio = require("cheerio");

/**
 * Scrape video details + real video URL
 * @param {string} videoId - example: "sawaranaide-kotesashi-kun-episode-05"
 */
async function scrapeVideo(videoId) {
  const baseUrl = "https://tube.hentaistream.com";
  const url = `${baseUrl}/${videoId}`;

  try {
    // ------------------------------
    // FETCH MAIN VIDEO PAGE
    // ------------------------------
    const { data: html } = await axios.get(url, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const $ = cheerio.load(html);

    // ------------------------------
    // VIDEO DETAILS PARSE
    // ------------------------------
    const addedAt = $(".videodetails .threebox p")
      .first()
      .text()
      .replace("Added:", "")
      .trim();

    const views = $(".videodetails .threebox p").eq(1).text().trim();

    const description = $(".videodetails .description p")
      .text()
      .trim();

    // tags
    const tags = [];
    $(".videodetails .videotags")
      .first()
      .find("a")
      .each((i, el) => tags.push($(el).text().trim()));

    // genres
    const genres = [];
    $(".videodetails .videotags")
      .eq(1)
      .find("a")
      .each((i, el) => genres.push($(el).text().trim()));

    // ------------------------------
    // Extract iframe SRC
    // ------------------------------
    const iframeSrc = $("iframe").attr("src");

    if (!iframeSrc || !iframeSrc.includes("/frames/")) {
      return {
        error: true,
        message: "Iframe source not found"
      };
    }

    // ------------------------------
    // FETCH IFRAME PAGE
    // ------------------------------
    const iframeUrl = iframeSrc.startsWith("http")
      ? iframeSrc
      : baseUrl + iframeSrc;

    const { data: iframeHtml } = await axios.get(iframeUrl, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const $$ = cheerio.load(iframeHtml);

    // ------------------------------
    // Extract REAL video file (mp4)
    // ------------------------------
    const videoUrl = $$("video source").attr("src") || null;

    return {
      videoId,
      addedAt,
      views,
      description,
      tags,
      genres,
      videoUrl
    };

  } catch (err) {
    return {
      error: true,
      message: err.message
    };
  }
}

module.exports = {
    scrapeVideo
};
