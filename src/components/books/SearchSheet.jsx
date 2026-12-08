import { useEffect, useRef, useState } from "react";
import { FiSearch, FiX, FiCheck } from "react-icons/fi";
import { booksApi, searchApi } from "@/lib/api";
import Cover from "./Cover";
import Note from "@/components/common/Note";

const STATUSES = [
  { id: "reading", label: "Reading now" },
  { id: "tbr", label: "Want to read" },
  { id: "read", label: "Finished" },
];

// Add a book by searching for it: type a name, tap the cover, pick a shelf. No photos, no typing details.
export default function SearchSheet({ onClose, onAdded }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(null);
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState(new Set());
  const input = useRef(null);

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // search as you type, after a short pause
  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); setError(""); return undefined; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await searchApi.search(q.trim(), ctrl.signal);
        setResults(res.data.results);
        if (!res.data.results.length) setError("No books found. Try the author's name too.");
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  const add = async (status) => {
    setSaving(true);
    try {
      const res = await booksApi.add(picked, status);
      setAdded((s) => new Set(s).add(picked.sourceKey));
      onAdded?.(res.data.book, res.data.created);
      setPicked(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const view = (r) => ({ ...r, author: (r.authors || []).join(", ") });

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Add a book">
        <div className="sheet-head">
          <h2>{picked ? "Which shelf?" : "Add a book"}</h2>
          <button className="icon-btn" type="button" onClick={picked ? () => setPicked(null) : onClose} aria-label="Close"><FiX /></button>
        </div>

        {picked ? (
          <>
            <div className="picked">
              <Cover book={view(picked)} />
              <div>
                <h3 style={{ fontSize: 22 }}>{picked.title}</h3>
                <p className="muted" style={{ marginTop: 4 }}>{view(picked).author}</p>
                <p className="muted" style={{ marginTop: 8, fontSize: 13 }}>
                  {[picked.publishedYear, picked.pageCount && `${picked.pageCount} pages`].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <div className="status-pick">
              {STATUSES.map((s) => (
                <button key={s.id} type="button" disabled={saving} onClick={() => add(s.id)}>{s.label}</button>
              ))}
            </div>
            {saving && <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>Placing it on your shelf…</p>}
          </>
        ) : (
          <>
            <label className="search-input">
              <FiSearch />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title or author" aria-label="Search books" />
              {loading && <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />}
            </label>
            {error && <p className="muted" style={{ marginTop: 14, fontSize: 14 }}>{error}</p>}
            {!q && <Note seed={3} style={{ marginTop: 18 }} />}
            <div className="results">
              {loading && !results.length && Array.from({ length: 6 }, (_, i) => <div key={i} className="cover skeleton" />)}
              {results.map((r) => (
                <button key={r.sourceKey} type="button" className={`result ${added.has(r.sourceKey) ? "added" : ""}`} onClick={() => setPicked(r)}>
                  <Cover book={view(r)} />
                  <b>{added.has(r.sourceKey) && <FiCheck />} {r.title}</b>
                  <span>{view(r).author}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
