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
  return <ProtectedRoute><section className="mx-auto max-w-5xl py-8"><p className="font-poppins text-sm uppercase tracking-[0.2em] text-[#99627A]">Grow your collection</p><h1 className="mb-8 mt-1 text-5xl font-semibold text-[#4a2c24]">Add a Book</h1><BookForm onSubmit={createBook} submitLabel="Add to library" /></section></ProtectedRoute>;
}
