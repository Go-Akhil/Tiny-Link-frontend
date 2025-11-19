import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function StatsPage() {
  const { code } = useParams();
  const [stat, setStat] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/links/${code}`);
        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          setStat({ error: json.error || "Not found" });
        } else {
          const data = await res.json();
          setStat(data);
        }
      } catch (err) {
        setStat({ error: "Server error" });
      } finally {
        setLoading(false);
      }
    })();
  }, [code]);

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <h1 className="brand">TinyLink</h1>
        </header>

        <div className="card">
          <h2>Stats: {code}</h2>
          {loading ? (
            <div>Loading…</div>
          ) : stat?.error ? (
            <div className="muted">{stat.error}</div>
          ) : (
            <div className="statBox">
              <p><strong>URL:</strong> <a href={stat.url} target="_blank" rel="noreferrer">{stat.url}</a></p>
              <p><strong>Clicks:</strong> {stat.clicks}</p>
              <p><strong>Last clicked:</strong> {stat.lastClicked ? new Date(stat.lastClicked).toLocaleString() : "—"}</p>
              <p><strong>Created:</strong> {new Date(stat.createdAt).toLocaleString()}</p>
              <div style={{marginTop:12}}>
                <Link to="/" className="btn">Back to Dashboard</Link>
              </div>
            </div>
          )}
        </div>

        <footer className="footer">
          <small>Stats page — route used by automated tests: <code>/code/:code</code></small>
        </footer>
      </div>
    </div>
  );
}
