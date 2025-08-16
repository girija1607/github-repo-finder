import { useState } from "react";

export default function Home() {
  const [username, setUsername] = useState("");
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchRepos() {
    if (!username.trim()) return;
    setLoading(true);
    setError("");
    setRepos([]);
    try {
      const res = await fetch(`/api/repos?username=${encodeURIComponent(username.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to fetch repos");
      setRepos(data);
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter") fetchRepos();
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "Inter, system-ui, Arial" }}>
      <h1>GitHub Repo Finder</h1>
      <div style={{ marginTop: 8, marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Enter GitHub username (e.g. torvalds)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={handleKey}
          style={{ padding: "0.6rem", width: 260, marginRight: 8 }}
        />
        <button onClick={fetchRepos} disabled={loading || !username.trim()}>
          {loading ? "Loading..." : "Fetch Repos"}
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && repos.length === 0 && !error && (
        <p>Type a username and click “Fetch Repos”.</p>
      )}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {repos.map((repo) => (
          <li key={repo.id} style={{
            padding: "12px 10px",
            border: "1px solid #eee",
            borderRadius: 10,
            marginBottom: 10
          }}>
            <a href={repo.html_url} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
              {repo.name}
            </a>
            {repo.description && <div style={{ color: "#555", marginTop: 4 }}>{repo.description}</div>}
            <div style={{ fontSize: 12, marginTop: 6 }}>
              ⭐ {repo.stargazers_count} · 🍴 {repo.forks_count} · 🧠 {repo.language ?? "—"} · ⏱️ {new Date(repo.updated_at).toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
