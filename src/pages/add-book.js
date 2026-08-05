import { useRouter } from "next/router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import BookForm from "@/components/books/BookForm";
import { booksApi } from "@/lib/api";

export default function AddBookPage() {
  const router = useRouter();
  const createBook = async (values) => {
    const response = await booksApi.create(values);
    await router.push(`/books/${response.data.book._id}`);
  };

  return (
    <ProtectedRoute>
      <section className="book-editor-page">
        <div className="vintage-page-heading">
          <p>The nerd in you found another one</p>
          <h1>Add a Book</h1>
          <span>Every new obsession deserves its proper place on the shelf.</span>
        </div>
        <BookForm onSubmit={createBook} submitLabel="Place on my shelf" />
      </section>
    </ProtectedRoute>
  );
}
