import { useCallback, useEffect, useState } from "react";
import { booksApi } from "@/lib/api";

export default function useBooks(initialFilters = {}, enabled = true) {
  const [filters, setFilters] = useState({ search: "", genre: "", tag: "", status: "", sort: "newest", page: 1, limit: 24, ...initialFilters });
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 24, total: 0, pages: 0 });
  const [summary, setSummary] = useState({ total: 0, tbr: 0, reading: 0, read: 0, genres: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBooks = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError("");
    try {
      const response = await booksApi.list(filters);
      setBooks(response.data.books);
      setPagination(response.data.pagination);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [enabled, filters]);

  const fetchSummary = useCallback(async () => {
    if (!enabled) return;
    try {
      const response = await booksApi.summary();
      setSummary(response.data);
    } catch {
      // The collection request provides the visible error state.
    }
  }, [enabled]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { fetchSummary(); }, [fetchSummary]);

  const updateFilters = (updates) => setFilters((current) => ({ ...current, ...updates, page: updates.page || 1 }));
  const refresh = async () => Promise.all([fetchBooks(), fetchSummary()]);

  const deleteBook = async (id) => {
    await booksApi.remove(id);
    await refresh();
  };

  const changeStatus = async (id, status) => {
    const response = await booksApi.updateStatus(id, status);
    setBooks((current) => current.map((book) => book._id === id ? response.data.book : book));
    await fetchSummary();
  };

  return { books, pagination, summary, filters, loading, error, updateFilters, refresh, deleteBook, changeStatus };
}
