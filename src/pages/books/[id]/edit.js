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

    booksApi.get(router.query.id)
      .then((response) => setBook(response.data.book))
      .catch((requestError) => setError(requestError.message));
  }, [isAuthenticated, router.isReady, router.query.id]);

  const updateBook = async (values) => {
    const response = await booksApi.update(book._id, values);
    await router.push(`/books/${response.data.book._id}`);
  };

  return (
    <ProtectedRoute>
      <section className="book-editor-page">
        <div className="vintage-page-heading">
          <p>Every nerd keeps a careful catalogue</p>
          <h1>Edit Book</h1>
          <span>Restore the details of this treasured volume.</span>
        </div>

        {error && <div className="vintage-form-error">{error}</div>}
        {!error && !book && <p className="vintage-loading">Opening the nerd catalogue...</p>}
        {book && (
          <BookForm
            book={book}
            onSubmit={updateBook}
            submitLabel="Save changes"
          />
        )}
      </section>
    </ProtectedRoute>
  );
}
