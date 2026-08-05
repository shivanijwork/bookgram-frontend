import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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

    booksApi.get(router.query.id)
      .then((response) => setBook(response.data.book))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [isAuthenticated, router.isReady, router.query.id]);

  const remove = async () => {
    if (!window.confirm(`Remove “${book.title}” from your library?`)) return;
    await booksApi.remove(book._id);
    await router.push("/library");
  };

  return (
    <ProtectedRoute>
      <section className="book-detail-page">
        {loading && (
          <p className="vintage-loading">Finding this volume for your inner nerd...</p>
        )}
        {error && <div className="vintage-form-error">{error}</div>}

        {book && (
          <div className="book-detail-card">
            <div className="book-detail-image">
              <BookCover url={book.coverUrl} title={book.title} />
              {book.spineImage && (
                <Image
                  src={book.spineImage}
                  alt={`${book.title} spine`}
                  width={80}
                  height={500}
                  unoptimized
                />
              )}
            </div>

            <div className="book-detail-copy">
              <p>{labels[book.status]} · Nerd-approved</p>
              <h1>{book.title}</h1>
              <h2>by {book.author}</h2>

              <div className="book-detail-tags">
                <span>{book.genre}</span>
                {(book.tags || []).map((tag) => <i key={tag}>#{tag}</i>)}
              </div>

              {book.rating && (
                <div className="book-detail-rating">
                  {"★".repeat(book.rating)} <small>{book.rating}/5</small>
                </div>
              )}

              {book.notes && (
                <blockquote>
                  <h3>Nerd notes & theories</h3>
                  <p>{book.notes}</p>
                </blockquote>
              )}

              <small>Catalogued {new Date(book.createdAt).toLocaleDateString()}</small>
              <div className="book-detail-actions">
                <Link href={`/books/${book._id}/edit`} className="vintage-primary">
                  Edit volume
                </Link>
                <button type="button" onClick={remove} className="vintage-danger">
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </ProtectedRoute>
  );
}
