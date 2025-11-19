import React, { useState } from "react";

export default function ShortenForm({ apiBase, onCreated, setToast }) {
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const validateCode = (c) => /^[A-Za-z0-9]{6,8}$/.test(c);

  const submit = async () => {
    if (!url.trim()) {
      setToast({ type: "error", text: "Please enter a URL" });
      return;
    }
    if (code && !validateCode(code)) {
      setToast({ type: "error", text: "Custom code must be 6-8 alphanumeric characters" });
      return;
    }
    setLoading(true);
    try {
      const body = code ? { url, code } : { url };
      const res = await fetch(`${apiBase}/api/links`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({ type: "error", text: json.error || "Create failed" });
      } else {
        onCreated(json);
        setUrl("");
        setCode("");
      }
    } catch (err) {
      setToast({ type: "error", text: "Server error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Create Short Link</h2>
      <div className="formRow">
        <input
          className="input"
          placeholder="https://example.com/very/long/url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </div>

      <div className="formRow smallRow">
        <input
          className="input smallInput"
          placeholder="Custom code (optional, 6-8 chars)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button className="btn" onClick={submit} disabled={loading}>
          {loading ? "Creating..." : "Shorten"}
        </button>
      </div>
      <div className="muted small">Codes: 6–8 alphanumeric. Custom codes must be unique.</div>
    </div>
  );
}
