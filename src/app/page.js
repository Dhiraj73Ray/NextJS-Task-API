//page.js

"use client";
import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [q, setQ] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const debRef = useRef(null);

  useEffect(() => {
    if (!q) { setTasks([]); return; }
    clearTimeout(debRef.current);
    debRef.current = setTimeout(fetchSuggestions, 400);
    return () => clearTimeout(debRef.current);
  }, [q]);

  async function fetchSuggestions() {
    setLoading(true);
    try {
      const res = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setTasks(data.tasks ?? []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 640, margin: "40px auto", padding: 16 }}>
      <h1>AI Task Suggestions</h1>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Type to get task ideas…"
        style={{ width: "100%", padding: 12, marginTop: 12 }}
      />
      {loading && <p>Loading…</p>}
      <ul style={{ marginTop: 16 }}>
        {tasks.map((t, i) => (
          <li key={i} style={{ margin: "12px 0" }}>
            <b>{t.title}</b>
            <div>{t.description}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
