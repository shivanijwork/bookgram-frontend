import Link from "next/link";
import Cover from "./Cover";

// One shelf: covers standing on a cream ledge, with reading progress for books in progress.
export default function ShelfRow({ title, books, emptyText, showProgress = false, onOpen, href }) {
  return (
    <section className="shelf-section">
      <header>
        <h2>{title}</h2>
        <span>{books.length} {books.length === 1 ? "book" : "books"}{href && books.length > 8 ? <> · <Link href={href}>See all</Link></> : null}</span>
      </header>
      <div className="ledge-wrap">
        <div className="ledge">
          {books.length === 0 && <div className="empty-shelf">{emptyText}</div>}
          {books.map((book) => {
            const pct = book.pageCount ? Math.min(100, Math.round(((book.currentPage || 0) / book.pageCount) * 100)) : 0;
            return (
              <button key={book._id} type="button" className="shelf-book" onClick={() => onOpen(book)} aria-label={book.title}>
                <Cover book={book} />
                {showProgress && <div className="progress" title={`${pct}%`}><i style={{ width: `${pct}%` }} /></div>}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
