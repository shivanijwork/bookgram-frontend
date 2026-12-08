import { useEffect } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import Cover from "./Cover";
import Note from "@/components/common/Note";

const LABEL = { tbr: "Want to read", reading: "Reading now", read: "Finished" };

// Tapping a book pulls it off the shelf: it swings round from its spine to show the cover.
export default function BookPeek({ book, onClose, onOpenPage }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pct = book.pageCount ? Math.min(100, Math.round(((book.currentPage || 0) / book.pageCount) * 100)) : null;
  return (
    <div className="overlay peek-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="peek" role="dialog" aria-modal="true" aria-label={book.title}>
        <button className="icon-btn peek-close" type="button" onClick={onClose} aria-label="Close"><FiX /></button>
        <div className="peek-book">
          <div className="peek-book__inner">
            <span className="peek-spine" style={{ background: book.spineColor, color: book.textColor }}><b>{book.title}</b></span>
            <Cover book={book} className="peek-cover" />
          </div>
        </div>
        <div className="peek-info">
          {book.status && <span className="chip">{LABEL[book.status]}</span>}
          <h2>{book.title}</h2>
          <p className="muted">{book.author}</p>
          {book.status === "reading" && pct !== null && (
            <div style={{ marginTop: 14 }}>
              <div className="progress" style={{ height: 8 }}><i style={{ width: `${pct}%` }} /></div>
              <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>{pct}% read</p>
            </div>
          )}
          <Note seed={(book.title || "").length} style={{ marginTop: 14 }} />
          {onOpenPage && <button className="btn btn-dark" type="button" style={{ marginTop: 18 }} onClick={onOpenPage}>Open book <FiArrowRight /></button>}
        </div>
      </div>
    </div>
  );
}
