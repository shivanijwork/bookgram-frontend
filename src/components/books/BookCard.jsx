import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { FiMoreVertical } from "react-icons/fi";

const statusLabels = { tbr: "TBR", reading: "Reading", read: "Read" };

export default function BookCard({ book, onDelete, onStatusChange }) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const seed = [...`${book._id}${book.title}`].reduce((total, character) => total + character.charCodeAt(0), 0);
  const spineStyle = {
    "--book-hue": `${[18, 29, 174, 7, 201, 346][seed % 6]}`,
    "--book-height": `${68 + (seed % 25)}%`,
    "--book-width": `${30 + (seed % 17)}px`,
  };

  const confirmDelete = () => {
    if (window.confirm(`Remove “${book.title}” from your library?`)) onDelete(book._id);
  };

  return (
    <article className="shelf-book" style={spineStyle}>
      <Link href={`/books/${book._id}`} className="book-spine" title={`${book.title} by ${book.author}`}>
        {book.spineImage ? <Image className="book-spine__photo" src={book.spineImage} alt={`${book.title} spine`} fill sizes="50px" unoptimized /> : <>
          <span className="book-spine__cap" />
          <span className="book-spine__title">{book.title}</span>
          <span className="book-spine__author">{book.author}</span>
          <span className="book-spine__foot" />
        </>}
      </Link>
      <button type="button" className="book-actions-trigger" onClick={() => setActionsOpen((open) => !open)} aria-expanded={actionsOpen} aria-label={`Actions for ${book.title}`}><FiMoreVertical /></button>
      {actionsOpen && (
        <div className="book-actions">
          <p>{book.title}</p>
          <select value={book.status} onChange={(event) => onStatusChange(book._id, event.target.value)} aria-label={`Reading status for ${book.title}`}>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <div className="book-actions__links">
            <Link href={`/books/${book._id}/edit`}>Edit</Link>
            <button type="button" onClick={confirmDelete}>Remove</button>
          </div>
        </div>
      )}
    </article>
  );
}
