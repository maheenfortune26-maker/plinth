import { Component } from "react";
import { useLocation } from "react-router-dom";

const isChunkError = (msg) => /dynamically imported module|Importing a module script failed|Loading chunk|error loading dynamically/i.test(msg);

class Boundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(prev) {
    // Clear the error when the visitor navigates to another page
    if (this.state.error && prev.pathname !== this.props.pathname) this.setState({ error: null });
  }

  componentDidCatch(error) {
    console.error(error);
    // After a new deploy, an open tab can ask for files that no longer exist. One reload fixes it.
    try {
      if (isChunkError(String(error?.message)) && !sessionStorage.getItem("plinth_reloaded")) {
        sessionStorage.setItem("plinth_reloaded", "1");
        window.location.reload();
      }
    } catch {}
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "96px 24px", fontFamily: "DM Sans, system-ui, sans-serif" }}>
        <h1 style={{ fontFamily: "Bricolage Grotesque, system-ui, sans-serif", fontSize: 32, margin: 0 }}>Something went wrong</h1>
        <p style={{ color: "#4B4842", lineHeight: 1.6 }}>This page failed to load. Reloading usually fixes it.</p>
        <pre style={{ whiteSpace: "pre-wrap", background: "#F5F4F2", padding: 12, borderRadius: 6, fontSize: 12, color: "#4B4842" }}>{String(this.state.error?.message || this.state.error)}</pre>
        <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
          <button onClick={() => window.location.reload()} style={{ background: "#2F5D4E", color: "#fff", border: 0, borderRadius: 6, padding: "10px 16px", cursor: "pointer" }}>Reload page</button>
          <a href="/" style={{ border: "1px solid #D4D1CB", borderRadius: 6, padding: "10px 16px", color: "#1F2328", textDecoration: "none" }}>Go home</a>
        </div>
      </div>
    );
  }
}

export default function RouteBoundary({ children }) {
  const { pathname } = useLocation();
  return <Boundary pathname={pathname}>{children}</Boundary>;
}
