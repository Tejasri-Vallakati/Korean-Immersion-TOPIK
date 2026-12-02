// api/krdict.js (Deploy on Vercel - automatically becomes /api/krdict)
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET");

  const { q = "한국", part = "word" } = req.query;
  const apiKey = process.env.KRDICT_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "Missing KRDICT_API_KEY" });
  }

  const url = `https://krdict.korean.go.kr/api/search?key=${apiKey}&q=${encodeURIComponent(
    q
  )}&part=${part}&level=level1&num=10`;

  try {
    const response = await fetch(url);
    const xml = await response.text();

    // Parse XML items into clean JSON
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => {
      const block = match[1];
      const getTag = (tag) => {
        const m = block.match(new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}>([\\s\\S]*?)<\\/${tag}>`));
        return m ? (m[1] || m[2] || "").trim() : "";
      };
      return {
        word: getTag("word"),
        pronunciation: getTag("pronunciation"),
        pos: getTag("pos"),
        definition: getTag("definition"),
        example: getTag("example"),
        audio: getTag("link"),
      };
    });

    res.status(200).json({ items });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch from krdict", details: err.message });
  }
}
