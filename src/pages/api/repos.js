// pages/api/repos.js
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { username } = req.query;
  if (!username) return res.status(400).json({ error: "Username is required" });

  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "nextjs-repo-demo",
    };

    // Optional: better rate limit using token
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const gh = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      { headers }
    );

    if (!gh.ok) {
      const msg = await gh.text();
      return res.status(gh.status).json({ error: msg || "GitHub error" });
    }

    const data = await gh.json();

    // Thin response (sirf useful fields)
    const slim = data.map(r => ({
      id: r.id,
      name: r.name,
      html_url: r.html_url,
      description: r.description,
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      language: r.language,
      updated_at: r.updated_at
    }));

    res.status(200).json(slim);
  } catch (e) {
    res.status(500).json({ error: e.message || "Server error" });
  }
}
