import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LinksTable({ links, loading, onDelete, apiBase, onToast }) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState({});

  if (loading) return <div className="card">Loading links...</div>;
  if (!links || links.length === 0)
    return <div className="card">No links yet — create your first short link above.</div>;

  const handleDelete = async (code) => {
    setDeleting((s) => ({ ...s, [code]: true }));
    await onDelete(code, (v) => setDeleting((s) => ({ ...s, [code]: v })));
  };

  return (
    <div className="card">
      <h2>All Links</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Short</th>
            <th>Target URL</th>
            <th>Clicks</th>
            <th>Last clicked</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {links.map((l) => (
            <tr key={l.code}>
              <td>
                <a className="link" href={`${apiBase}/${l.code}`} target="_blank" rel="noreferrer">
                  {`${apiBase}/${l.code}`}
                </a>
              </td>
              <td className="urlcell" title={l.url}>{l.url}</td>
              <td>{l.clicks}</td>
              <td>{l.lastClicked ? new Date(l.lastClicked).toLocaleString() : "-"}</td>
              <td>
                <button
                  className="small"
                  onClick={() => {
                    navigator.clipboard.writeText(`${apiBase}/${l.code}`);
                    onToast({ type: "success", text: "Copied to clipboard" });
                  }}
                >
                  Copy
                </button>
                <button
                  className="small danger"
                  onClick={() => handleDelete(l.code)}
                  disabled={deleting[l.code]}
                >
                  {deleting[l.code] ? "Deleting..." : "Delete"}
                </button>
                <button className="small" onClick={() => navigate(`/code/${l.code}`)}>
                  Stats
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
