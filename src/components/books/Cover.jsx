import { useState } from "react";

// A book cover. If there's no image (or it fails to load), a cover is drawn from the book's spine colour and title.
export default function Cover({ book, className = "", style }) {
  const [broken, setBroken] = useState(false);
  const showImage = book.coverUrl && !broken;
  return (
    <div className={`cover ${className}`} style={{ background: book.spineColor || "#2f3a56", ...style }}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={book.coverUrl} alt={`Cover of ${book.title}`} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <div className="cover-fallback" style={{ color: book.textColor || "#fbf6ec" }}>
          <b>{book.title}</b>
          <span>{book.author}</span>
        </div>
      )}
    </div>
  );
}
