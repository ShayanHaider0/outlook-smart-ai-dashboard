import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

class Boundary extends React.Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="empty">
        <h2>This screen could not be shown</h2>
        <p>{String(this.state.err.message || this.state.err)}</p>
        <button className="btn" onClick={() => location.reload()}>Reload</button>
      </div>
    );
  }
}

// The focus ring is for keyboard users only; after a tap it looks like a stray box.
addEventListener("keydown", e => { if (e.key === "Tab") document.documentElement.dataset.keys = "1"; });
addEventListener("pointerdown", () => { delete document.documentElement.dataset.keys; }, true);

createRoot(document.getElementById("root")).render(<Boundary><App /></Boundary>);
