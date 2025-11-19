import React, { useEffect, useState } from "react";
import ShortenForm from "./components/ShortenForm";
import LinksTable from "./components/LinksTable";
import Toast from "./components/Toast";

const API_BASE = import.meta.env.VITE_API_BASE || "https://tiny-link-backend-1415.onrender.com";

export default function App() {
  const [links, setLinks] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState({ field: "createdAt", dir: "desc" });

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/links`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setLinks(data);
    } catch (err) {
      setToast({ type: "error", text: "Could not load links" });
      setLinks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleCreated = (newLink) => {
    setLinks((s) => [newLink, ...(s || [])]);
    setToast({ type: "success", text: "Short link created" });
  };

  const handleDelete = async (code, onProgress) => {
    if (!confirm("Delete this link? This action cannot be undone.")) return;
    try {
      onProgress(true);
      const res = await fetch(`${API_BASE}/api/links/${code}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        setToast({ type: "error", text: err.error || "Delete failed" });
        return;
      }
      setLinks((s) => s.filter((l) => l.code !== code));
      setToast({ type: "success", text: "Deleted" });
    } catch (err) {
      setToast({ type: "error", text: "Server error" });
    } finally {
      onProgress(false);
    }
  };

  // search + sort applied view
  const filtered = (links || []).filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (l.code || "").toLowerCase().includes(q) || (l.url || "").toLowerCase().includes(q);
  });

  const sorted = filtered.sort((a,b) => {
    const f = sortBy.field;
    const dir = sortBy.dir === "asc" ? 1 : -1;
    const va = a[f] ?? "";
    const vb = b[f] ?? "";
    if (f === "createdAt" || f === "lastClicked") {
      return (new Date(va) - new Date(vb)) * dir;
    }
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
    return va.toString().localeCompare(vb.toString()) * dir;
  });

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <h1 className="brand">TinyLink</h1>
          <p className="tag">Shorten URLs, track clicks & manage your links.</p>
        </header>

        <ShortenForm apiBase={API_BASE} onCreated={handleCreated} setToast={setToast} />

        <div className="controls">
          <input
            className="search"
            placeholder="Search by code or url..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="sorts">
            <label>Sort:</label>
            <select
              value={`${sortBy.field}:${sortBy.dir}`}
              onChange={(e) => {
                const [field, dir] = e.target.value.split(":");
                setSortBy({ field, dir });
              }}
            >
              <option value="createdAt:desc">Newest</option>
              <option value="createdAt:asc">Oldest</option>
              <option value="clicks:desc">Most clicked</option>
              <option value="clicks:asc">Least clicked</option>
              <option value="lastClicked:desc">Last clicked</option>
            </select>
          </div>
        </div>

        <LinksTable
          links={sorted}
          loading={loading}
          onDelete={handleDelete}
          apiBase={API_BASE}
          onToast={setToast}
        />

        <footer className="footer">
          <small>Health: GET /healthz - make sure your backend is running.</small>
        </footer>
      </div>

      {toast && <Toast type={toast.type} text={toast.text} onClose={() => setToast(null)} />}
    </div>
  );
}
