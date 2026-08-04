import { useState } from "react";
import BookCover from "./BookCover";

const emptyBook = { title: "", author: "", genre: "", tags: "", status: "tbr", coverUrl: "", rating: "", notes: "" };

const toFormValues = (book) => book ? {
  title: book.title || "", author: book.author || "", genre: book.genre || "",
  tags: (book.tags || []).join(", "), status: book.status || "tbr",
  coverUrl: book.coverUrl || "", rating: book.rating || "", notes: book.notes || "",
} : emptyBook;

export default function BookForm({ book, onSubmit, submitLabel = "Save book" }) {
  const [fields, setFields] = useState(() => toFormValues(book));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!fields.title.trim()) next.title = "Title is required";
    if (!fields.author.trim()) next.author = "Author is required";
    if (!fields.genre.trim()) next.genre = "Genre is required";
    if (fields.coverUrl) {
      try {
        const url = new URL(fields.coverUrl);
        if (!["http:", "https:"].includes(url.protocol)) next.coverUrl = "Use an HTTP or HTTPS URL";
      } catch { next.coverUrl = "Enter a valid URL"; }
    }
    if (fields.rating && (!Number.isInteger(Number(fields.rating)) || Number(fields.rating) < 1 || Number(fields.rating) > 5)) next.rating = "Choose a rating from 1 to 5";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: fields.title,
        author: fields.author,
        genre: fields.genre,
        tags: fields.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        status: fields.status,
        coverUrl: fields.coverUrl,
        rating: fields.rating ? Number(fields.rating) : null,
        notes: fields.notes,
      });
    } catch (error) {
      setErrors(Object.fromEntries((error.errors || []).map((item) => [item.field, item.message])));
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const input = (name, label, options = {}) => (
    <label className={options.full ? "block md:col-span-2" : "block"} htmlFor={name}>
      <span className="mb-1.5 block text-sm font-medium text-[#4a2c24]">{label}</span>
      <input id={name} name={name} type={options.type || "text"} value={fields[name]} maxLength={options.maxLength} onChange={(event) => setFields((current) => ({ ...current, [name]: event.target.value }))} className="w-full rounded-lg border border-[#d7c0a5] bg-white px-4 py-3 outline-none focus:border-[#99627A] focus:ring-2 focus:ring-[#99627A]/20" aria-invalid={Boolean(errors[name])} />
      {errors[name] && <span className="mt-1 block text-sm text-red-700">{errors[name]}</span>}
    </label>
  );

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[220px_1fr]" noValidate>
      <div><BookCover url={fields.coverUrl} title={fields.title || "Your book"} /><p className="mt-3 text-center font-poppins text-xs text-[#76584d]">Cover preview</p></div>
      <div className="grid gap-5 rounded-2xl border border-[#d7c0a5] bg-[#fffaf1] p-6 shadow-sm md:grid-cols-2">
        {input("title", "Title", { maxLength: 200 })}
        {input("author", "Author", { maxLength: 160 })}
        {input("genre", "Primary genre", { maxLength: 80 })}
        {input("tags", "Tags (comma separated)")}
        <label className="block" htmlFor="status"><span className="mb-1.5 block text-sm font-medium text-[#4a2c24]">Reading status</span><select id="status" value={fields.status} onChange={(event) => setFields((current) => ({ ...current, status: event.target.value }))} className="w-full rounded-lg border border-[#d7c0a5] bg-white px-4 py-3"><option value="tbr">To Be Read</option><option value="reading">Currently Reading</option><option value="read">Read</option></select></label>
        <label className="block" htmlFor="rating"><span className="mb-1.5 block text-sm font-medium text-[#4a2c24]">Rating (optional)</span><select id="rating" value={fields.rating} onChange={(event) => setFields((current) => ({ ...current, rating: event.target.value }))} className="w-full rounded-lg border border-[#d7c0a5] bg-white px-4 py-3"><option value="">Not rated</option>{[1,2,3,4,5].map((rating) => <option key={rating} value={rating}>{rating} star{rating > 1 ? "s" : ""}</option>)}</select>{errors.rating && <span className="mt-1 block text-sm text-red-700">{errors.rating}</span>}</label>
        {input("coverUrl", "Cover image URL (optional)", { full: true, type: "url", maxLength: 2048 })}
        <label className="block md:col-span-2" htmlFor="notes"><span className="mb-1.5 block text-sm font-medium text-[#4a2c24]">Personal notes (optional)</span><textarea id="notes" value={fields.notes} maxLength={5000} rows={6} onChange={(event) => setFields((current) => ({ ...current, notes: event.target.value }))} className="w-full resize-y rounded-lg border border-[#d7c0a5] bg-white px-4 py-3 outline-none focus:border-[#99627A] focus:ring-2 focus:ring-[#99627A]/20" /><span className="mt-1 block text-right font-poppins text-xs text-[#76584d]">{fields.notes.length}/5000</span></label>
        {formError && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 md:col-span-2" role="alert">{formError}</div>}
        <div className="md:col-span-2"><button type="submit" disabled={submitting} className="button min-w-40 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Saving…" : submitLabel}</button></div>
      </div>
    </form>
  );
}
