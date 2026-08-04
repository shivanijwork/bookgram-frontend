import Link from "next/link";
import BookCover from "./BookCover";

const statusLabels = { tbr: "TBR", reading: "Reading", read: "Read" };

export default function BookCard({ book, onDelete, onStatusChange }) {
  const confirmDelete = () => {
    if (window.confirm(`Remove “${book.title}” from your library?`)) onDelete(book._id);
  };

  return (
    <article className="group rounded-xl border border-[#d7c0a5] bg-[#fffaf1] p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/books/${book._id}`}><BookCover url={book.coverUrl} title={book.title} /></Link>
      <div className="px-1 pb-1 pt-4">
        <Link href={`/books/${book._id}`} className="line-clamp-2 text-xl font-semibold text-[#4a2c24] hover:text-[#99627A]">{book.title}</Link>
        <p className="mt-1 truncate font-poppins text-sm text-[#76584d]">{book.author}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#eadbc8] px-2.5 py-1 font-poppins text-xs text-[#643843]">{book.genre}</span>
          {book.rating && <span className="text-sm text-amber-700" aria-label={`${book.rating} out of 5 stars`}>{"★".repeat(book.rating)}</span>}
        </div>
        <select value={book.status} onChange={(event) => onStatusChange(book._id, event.target.value)} className="mt-3 w-full rounded-md border border-[#d7c0a5] bg-white px-2 py-2 font-poppins text-sm text-[#4a2c24]" aria-label={`Reading status for ${book.title}`}>
          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <div className="mt-3 flex gap-2 font-poppins text-sm">
          <Link href={`/books/${book._id}/edit`} className="flex-1 rounded-md border border-[#99627A] px-3 py-2 text-center text-[#643843] hover:bg-[#f1e4d3]">Edit</Link>
          <button type="button" onClick={confirmDelete} className="flex-1 rounded-md border border-red-300 px-3 py-2 text-red-700 hover:bg-red-50">Delete</button>
        </div>
      </div>
    </article>
  );
}
