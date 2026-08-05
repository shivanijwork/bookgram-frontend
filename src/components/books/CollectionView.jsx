import { useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import BookCard from "./BookCard";
import useBooks from "@/hooks/useBooks";
import { useAuth } from "@/context/AuthContext";

const statusLabels = { tbr: "TBR", reading: "Reading", read: "Read" };

export default function CollectionView({ fixedStatus = "", title = "My Library", eyebrow = "Where your inner nerd lives" }) {
  const { isAuthenticated } = useAuth();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const collection = useBooks(fixedStatus ? { status: fixedStatus } : {}, isAuthenticated);
  const { books, pagination, summary, filters, loading, error, updateFilters, refresh, deleteBook, changeStatus } = collection;
  const shelves = books.reduce((groups, book) => {
    const genre = book.genre?.trim() || "Uncategorised";
    const existing = groups.find((group) => group.name.toLowerCase() === genre.toLowerCase());
    if (existing) existing.books.push(book);
    else groups.push({ name: genre, books: [book] });
    return groups;
  }, []);

  return (
    <ProtectedRoute>
      <section className="library-room" aria-labelledby="library-title">
        <div className="library-toolbar">
          <div className="library-title-wrap"><p>{eyebrow}</p><h1 id="library-title">{title}</h1></div>
          <button className="library-filter-toggle" type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen}>Find a book</button>
          <Link href="/add-book" className="library-add">+ Add book</Link>
        </div>

        <div className="library-summary" aria-label="Collection summary">
          {[["Total", summary.total], ["TBR", summary.tbr], ["Reading", summary.reading], ["Read", summary.read], ["Genres", summary.genres]].map(([label, value]) => <span key={label}><strong>{value}</strong> {label}</span>)}
        </div>

        <div className={`library-filters ${filtersOpen ? "is-open" : ""}`}>
          <input value={filters.search} onChange={(event) => updateFilters({ search: event.target.value })} placeholder="Search title or author" />
          <input value={filters.genre} onChange={(event) => updateFilters({ genre: event.target.value })} placeholder="Genre" />
          {!fixedStatus && <select value={filters.status} onChange={(event) => updateFilters({ status: event.target.value })}><option value="">All statuses</option>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>}
          <input value={filters.tag} onChange={(event) => updateFilters({ tag: event.target.value })} placeholder="Tag" />
          <select value={filters.sort} onChange={(event) => updateFilters({ sort: event.target.value })}><option value="newest">Recently added</option><option value="oldest">Oldest added</option><option value="title-asc">Title A–Z</option><option value="title-desc">Title Z–A</option><option value="author-asc">Author A–Z</option><option value="rating-desc">Highest rated</option></select>
        </div>

        {loading && <div className="library-message" role="status">Dusting the shelves...</div>}
        {!loading && error && <div className="library-message"><p>{error}</p><button type="button" onClick={refresh}>Try again</button></div>}
        {!loading && !error && !books.length && <div className="library-message"><p>Your nerd shelf is feeling lonely.</p><span>Add a new obsession or adjust the active filters.</span></div>}
        {!loading && !error && shelves.length > 0 && (
          <div className="bookcase">{shelves.map((shelf) => (
            <section className="book-shelf" key={shelf.name} aria-label={`${shelf.name} books`}>
              <h2>{shelf.name}</h2>
              <div className="book-shelf__well"><div className="book-shelf__books">{shelf.books.map((book) => <BookCard key={book._id} book={book} onDelete={deleteBook} onStatusChange={changeStatus} />)}</div></div>
              <div className="book-shelf__ledge" />
            </section>
          ))}</div>
        )}

        {pagination.pages > 1 && <div className="library-pagination"><button type="button" disabled={pagination.page <= 1} onClick={() => updateFilters({ page: pagination.page - 1 })}>Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button type="button" disabled={pagination.page >= pagination.pages} onClick={() => updateFilters({ page: pagination.page + 1 })}>Next</button></div>}
      </section>
    </ProtectedRoute>
  );
}
