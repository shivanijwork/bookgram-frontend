import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import BookCover from "@/components/books/BookCover";
import { useAuth } from "@/context/AuthContext";
import { booksApi } from "@/lib/api";

const labels = { tbr: "To Be Read", reading: "Currently Reading", read: "Read" };

export default function BookDetailsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!router.isReady || !isAuthenticated) return;
    booksApi.get(router.query.id).then((response) => setBook(response.data.book)).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [isAuthenticated, router.isReady, router.query.id]);

  const remove = async () => {
    if (!window.confirm(`Remove “${book.title}” from your library?`)) return;
    await booksApi.remove(book._id);
    await router.push("/library");
  };

  return <ProtectedRoute><section className="mx-auto max-w-5xl py-10">{loading && <p className="py-20 text-center">Loading book…</p>}{error && <div className="rounded-xl bg-red-50 p-6 text-center text-red-800">{error}</div>}{book && <div className="grid gap-10 md:grid-cols-[260px_1fr]"><BookCover url={book.coverUrl} title={book.title} /><div><p className="font-poppins text-sm uppercase tracking-[0.2em] text-[#99627A]">{labels[book.status]}</p><h1 className="mt-2 text-5xl font-semibold text-[#4a2c24]">{book.title}</h1><p className="mt-3 text-2xl text-[#76584d]">by {book.author}</p><div className="mt-6 flex flex-wrap gap-2"><span className="rounded-full bg-[#eadbc8] px-3 py-1 text-[#643843]">{book.genre}</span>{(book.tags || []).map((tag) => <span key={tag} className="rounded-full border border-[#d7c0a5] px-3 py-1 text-[#76584d]">#{tag}</span>)}</div>{book.rating && <p className="mt-6 text-xl text-amber-700">{"★".repeat(book.rating)} <span className="font-poppins text-sm text-[#76584d]">{book.rating}/5</span></p>}{book.notes && <div className="mt-7 rounded-xl border border-[#d7c0a5] bg-[#fffaf1] p-5"><h2 className="text-xl font-semibold text-[#4a2c24]">My notes</h2><p className="mt-2 whitespace-pre-wrap font-poppins leading-7 text-[#76584d]">{book.notes}</p></div>}<p className="mt-5 font-poppins text-xs text-[#76584d]">Added {new Date(book.createdAt).toLocaleDateString()}</p><div className="mt-8 flex gap-3"><Link href={`/books/${book._id}/edit`} className="button">Edit book</Link><button type="button" onClick={remove} className="rounded-md border border-red-400 px-5 py-2 font-semibold uppercase text-red-700 hover:bg-red-50">Delete</button></div></div></div>}</section></ProtectedRoute>;
}
