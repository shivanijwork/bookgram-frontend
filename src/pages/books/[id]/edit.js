import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import BookForm from "@/components/books/BookForm";
import { useAuth } from "@/context/AuthContext";
import { booksApi } from "@/lib/api";

export default function EditBookPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!router.isReady || !isAuthenticated) return;
    booksApi.get(router.query.id).then((response) => setBook(response.data.book)).catch((requestError) => setError(requestError.message));
  }, [isAuthenticated, router.isReady, router.query.id]);

  const updateBook = async (values) => {
    const response = await booksApi.update(book._id, values);
    await router.push(`/books/${response.data.book._id}`);
  };

  return <ProtectedRoute><section className="mx-auto max-w-5xl py-8"><p className="font-poppins text-sm uppercase tracking-[0.2em] text-[#99627A]">Update your collection</p><h1 className="mb-8 mt-1 text-5xl font-semibold text-[#4a2c24]">Edit Book</h1>{error && <div className="rounded-xl bg-red-50 p-6 text-center text-red-800">{error}</div>}{!error && !book && <p className="py-20 text-center">Loading book…</p>}{book && <BookForm book={book} onSubmit={updateBook} submitLabel="Save changes" />}</section></ProtectedRoute>;
}
