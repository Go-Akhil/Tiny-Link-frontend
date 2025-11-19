import React, { useEffect } from "react";

export default function Toast({ type = "info", text = "", onClose = () => {} }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`toast ${type}`}>
      <div className="toastInner">{text}</div>
      <button className="toastClose" onClick={onClose}>✕</button>
    </div>
  );
}
