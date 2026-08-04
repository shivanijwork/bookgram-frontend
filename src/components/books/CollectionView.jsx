import Link from "next/link";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import BookCard from "./BookCard";
import useBooks from "@/hooks/useBooks";
import { useAuth } from "@/context/AuthContext";

const statusLabels = { tbr: "TBR", reading: "Reading", read: "Read" };

export default function CollectionView({ fixedStatus = "", title = "My Library", eyebrow = "Personal collection" }) {
  const { isAuthenticated } = useAuth();
  const collection = useBooks(fixedStatus ? { status: fixedStatus } : {}, isAuthenticated);
  const { books, pagination, summary, filters, loading, error, updateFilters, refresh, deleteBook, changeStatus } = collection;

  return (
    <ProtectedRoute>
      <section className="mx-auto max-w-7xl py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="font-poppins text-sm uppercase tracking-[0.2em] text-[#99627A]">{eyebrow}</p><h1 className="mt-1 text-5xl font-semibold text-[#4a2c24]">{title}</h1></div>
          <Link href="/add-book" className="button">Add a book</Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[['Total', summary.total], ['TBR', summary.tbr], ['Reading', summary.reading], ['Read', summary.read], ['Genres', summary.genres]].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-[#d7c0a5] bg-[#fffaf1] p-4"><p className="text-3xl font-semibold text-[#4a2c24]">{value}</p><p className="font-poppins text-xs uppercase tracking-wide text-[#76584d]">{label}</p></div>
          ))}
        </div>

        <div className="mt-6 grid gap-3 rounded-xl border border-[#d7c0a5] bg-[#fffaf1] p-4 md:grid-cols-6">
          <input value={filters.search} onChange={(event) => updateFilters({ search: event.target.value })} placeholder="Search title or author" className="rounded-md border border-[#d7c0a5] px-3 py-2 md:col-span-2" />
          <input value={filters.genre} onChange={(event) => updateFilters({ genre: event.target.value })} placeholder="Genre" className="rounded-md border border-[#d7c0a5] px-3 py-2" />
          {!fixedStatus && <select value={filters.status} onChange={(event) => updateFilters({ status: event.target.value })} className="rounded-md border border-[#d7c0a5] px-3 py-2"><option value="">All statuses</option>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>}
          <input value={filters.tag} onChange={(event) => updateFilters({ tag: event.target.value })} placeholder="Tag" className="rounded-md border border-[#d7c0a5] px-3 py-2" />
          <select value={filters.sort} onChange={(event) => updateFilters({ sort: event.target.value })} className="rounded-md border border-[#d7c0a5] px-3 py-2"><option value="newest">Recently added</option><option value="oldest">Oldest added</option><option value="title-asc">Title A–Z</option><option value="title-desc">Title Z–A</option><option value="author-asc">Author A–Z</option><option value="rating-desc">Highest rated</option></select>
        </div>

        {loading && <div className="py-20 text-center font-poppins text-[#76584d]" role="status">Loading your collection…</div>}
        {!loading && error && <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-800"><p>{error}</p><button type="button" onClick={refresh} className="mt-3 underline">Try again</button></div>}
        {!loading && !error && !books.length && <div className="mt-8 rounded-xl border border-dashed border-[#b99777] bg-[#fffaf1] px-6 py-16 text-center"><p className="text-2xl text-[#4a2c24]">No books found.</p><p className="mt-2 font-poppins text-sm text-[#76584d]">Add your first book or adjust the active filters.</p></div>}
        {!loading && !error && books.length > 0 && <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">{books.map((book) => <BookCard key={book._id} book={book} onDelete={deleteBook} onStatusChange={changeStatus} />)}</div>}

        {pagination.pages > 1 && <div className="mt-8 flex items-center justify-center gap-4 font-poppins text-sm"><button type="button" disabled={pagination.page <= 1} onClick={() => updateFilters({ page: pagination.page - 1 })} className="rounded-md border px-4 py-2 disabled:opacity-40">Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button type="button" disabled={pagination.page >= pagination.pages} onClick={() => updateFilters({ page: pagination.page + 1 })} className="rounded-md border px-4 py-2 disabled:opacity-40">Next</button></div>}
      </section>
    </ProtectedRoute>
  );
}
