// Vercel serverless function: /api/tmdb
// The browser calls this file; only THIS file knows the TMDB token.
// Token is read from the TMDB_TOKEN environment variable (set in Vercel dashboard).

const TMDB_BASE = "https://api.themoviedb.org/3";

// Only these TMDB endpoints may be reached through the proxy.
const ALLOWED_PATHS = [
  /^\/trending\/movie\/(day|week)$/,
  /^\/movie\/(top_rated|popular|upcoming)$/,
  /^\/genre\/movie\/list$/,
  /^\/search\/movie$/,
  /^\/movie\/\d+$/,
  /^\/movie\/\d+\/(similar|videos|credits|reviews)$/,
];

// Only these query parameters are forwarded to TMDB.
const ALLOWED_PARAMS = ["page", "query", "language"];

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TMDB_TOKEN;

  if (!token) {
    return res
      .status(500)
      .json({ error: "TMDB_TOKEN is not set on the server" });
  }

  const path = req.query.path;

  // Validate the complete path before using it to construct the TMDB URL.
  if (
    typeof path !== "string" ||
    !ALLOWED_PATHS.some((rule) => rule.test(path))
  ) {
    return res.status(400).json({ error: "Path not allowed" });
  }

  const params = new URLSearchParams();

  ALLOWED_PARAMS.forEach(function (name) {
    const value = Array.isArray(req.query[name])
      ? req.query[name][0]
      : req.query[name];

    if (value !== undefined) {
      params.set(name, String(value));
    }
  });

  if (path === "/search/movie") {
    params.set("include_adult", "false");
  }

  try {
    const tmdbResponse = await fetch(`${TMDB_BASE}${path}?${params}`, {
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await tmdbResponse.json();

    if (tmdbResponse.ok) {
      // Vercel's CDN caches successful answers for 5 minutes -> fewer TMDB calls
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=300, stale-while-revalidate=600",
      );
    }

    return res.status(tmdbResponse.status).json(data);
  } catch (error) {
    return res.status(502).json({ error: "Could not reach TMDB" });
  }
};
