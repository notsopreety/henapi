const axios = require("axios");
const cheerio = require("cheerio");

async function scrapeLatest(page = 1) {
  const baseUrl = "https://tube.hentaistream.com";
  const url = page === 1
    ? `${baseUrl}/`
    : `${baseUrl}/page/${page}`;

  try {
    const { data: html } = await axios.get(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });

    const $ = cheerio.load(html);

    // ===========================
    // PAGINATION INFO
    // ===========================
    let totalPage = 1;
    let currentPage = page;

    const pageInfo = $(".navigation #wp_page_numbers .page_info").text().trim();
    const match = pageInfo.match(/Page\s+(\d+)\s+of\s+(\d+)/i);

    if (match) {
      currentPage = Number(match[1]);
      totalPage = Number(match[2]);
    }

    // ===========================
    // CONTENT EXTRACTION
    // ===========================
    const results = [];

    $("#lastesteps_id .post").each((_, el) => {
      const post = $(el);

      const postId = post.attr("id") || "";

      const link = post.find(".postimg a").attr("href") || "";
      const title = post.find(".posttitle a").attr("title")?.trim() || "";
      const image = post.find(".postimg img").attr("src") || "";

      let id = "";
      if (link) {
        id = link.replace("https://tube.hentaistream.com/", "").replace(/\/$/, "");
      }

      const tags = [];
      post.find(".posttags a").each((_, t) => {
        tags.push($(t).text().trim());
      });

      const views = post.find(".view").text().trim();
      const addedAt = post.find(".dtcreated").text().replace("Added:", "").trim();

      results.push({
        postId,
        id,
        title,
        image,
        tags,
        views,
        addedAt,
      });
    });

    return {
      totalPage,
      currentPage,
      data: results,
    };

  } catch (err) {
    return { error: true, message: err.message };
  }
}

// EXPORT IT
module.exports = {
  scrapeLatest,
};
