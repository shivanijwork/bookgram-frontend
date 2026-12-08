import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FiArrowLeft, FiHeart, FiStar, FiTrash2, FiX } from "react-icons/fi";
import { PiFireFill } from "react-icons/pi";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Cover from "@/components/books/Cover";
import Note from "@/components/common/Note";
import { useToast } from "@/components/common/Toast";
import { booksApi, journeyApi } from "@/lib/api";

const STATUS = [["tbr", "Want to read"], ["reading", "Reading"], ["read", "Finished"]];
const dateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

// soft background from the spine colour, like the cover is glowing behind the page
const tint = (hex = "#2f3a56", a = 0.22) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

function BookPage() {
  const router = useRouter();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState("");
  const [quote, setQuote] = useState({ text: "", page: "" });
  const [notes, setNotes] = useState("");
  const [toast, toastNode] = useToast();

  useEffect(() => {
    if (!router.query.id) return;
    booksApi.get(router.query.id).then((r) => {
      setBook(r.data.book);
      setNotes(r.data.book.notes || "");
      setPage(String(r.data.book.currentPage || ""));
    }).catch((e) => setError(e.message));
  }, [router.query.id]);

  const save = async (values, msg) => {
    try {
      const r = await booksApi.update(book._id, values);
      setBook(r.data.book);
      if (msg) toast(msg);
    } catch (e) { toast(e.message); }
  };

  const logPage = async (e) => {
    e.preventDefault();
    try {
      const r = await journeyApi.log({ bookId: book._id, currentPage: Number(page) });
      setBook(r.data.book);
      toast(`Logged. ${r.data.streak.current}-day streak`);
    } catch (err) { toast(err.message); }
  };

  const addQuote = async (e) => {
    e.preventDefault();
    if (!quote.text.trim()) return;
    try {
      const r = await booksApi.addQuote(book._id, quote.text, quote.page === "" ? null : Number(quote.page));
      setBook(r.data.book);
      setQuote({ text: "", page: "" });
    } catch (err) { toast(err.message); }
  };

  const remove = async () => {
    if (!window.confirm(`Remove “${book.title}” from your shelf?`)) return;
    await booksApi.remove(book._id);
    router.push("/shelf");
  };

  if (error) return <div className="center"><p>{error} · <Link href="/shelf">Back to shelf</Link></p></div>;
  if (!book) return <div className="center"><div className="spinner" /></div>;

  const pct = book.pageCount ? Math.min(100, Math.round(((book.currentPage || 0) / book.pageCount) * 100)) : null;
  return (
    <>
      <Link href="/shelf" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}><FiArrowLeft /> Shelf</Link>
      <section className="book-hero" style={{ background: `linear-gradient(160deg, ${tint(book.spineColor, 0.28)}, ${tint(book.spineColor, 0.08)})` }}>
        <Cover book={book} />
        <div>
          <h1>{book.title}</h1>
          <p className="by">{book.author}</p>
          <div className="meta">
            {book.genre && <span className="chip">{book.genre}</span>}
            {book.pageCount && <span className="chip">{book.pageCount} pages</span>}
            {book.publishedYear && <span className="chip">{book.publishedYear}</span>}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18, alignItems: "center" }}>
            <div className="seg">
              {STATUS.map(([id, label]) => (
                <button key={id} type="button" className={book.status === id ? "on" : ""} onClick={() => save({ status: id }, id === "read" ? "Finished. Well read." : "Moved")}>{label}</button>
              ))}
            </div>
            <button type="button" className="icon-btn" onClick={() => save({ favourite: !book.favourite }, book.favourite ? "Removed from favourites" : "Added to favourites")}
              aria-label="Favourite" style={{ background: book.favourite ? "var(--peach)" : "rgba(255,255,255,.6)", color: book.favourite ? "#fff" : "inherit" }}><FiHeart /></button>
          </div>
        </div>
      </section>

      <div className="cards">
        {book.status === "reading" && (
          <form className="card" onSubmit={logPage}>
            <h3>Today&apos;s reading</h3>
            {pct !== null && (
              <>
                <div className="progress" style={{ height: 8 }}><i style={{ width: `${pct}%` }} /></div>
                <p className="muted" style={{ fontSize: 13, margin: "8px 0 14px" }}>Page {book.currentPage || 0} of {book.pageCount} · {pct}%</p>
              </>
            )}
            <label className="field">Which page are you on now?
              <input type="number" min="0" max={book.pageCount || undefined} value={page} onChange={(e) => setPage(e.target.value)} inputMode="numeric" />
            </label>
            <button className="btn btn-dark" style={{ marginTop: 12, width: "100%" }} type="submit"><PiFireFill /> Log reading</button>
          </form>
        )}

        <div className="card">
          <h3>Your rating</h3>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" className={book.rating >= n ? "on" : ""} onClick={() => save({ rating: book.rating === n ? null : n })} aria-label={`${n} stars`}><FiStar fill={book.rating >= n ? "currentColor" : "none"} /></button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginTop: 16 }}>
            <label className="field">Started<input type="date" value={dateInput(book.startedAt)} onChange={(e) => save({ startedAt: e.target.value || null })} /></label>
            <label className="field">Finished<input type="date" value={dateInput(book.finishedAt)} onChange={(e) => save({ finishedAt: e.target.value || null })} /></label>
          </div>
        </div>

        <div className="card">
          <h3>Favourite lines</h3>
          {!book.quotes?.length && <Note seed={4} style={{ marginBottom: 12 }} />}
          {book.quotes?.map((q) => (
            <div key={q._id} className="quote">{q.text}{q.page ? <small>page {q.page}</small> : null}
              <button type="button" onClick={async () => setBook((await booksApi.removeQuote(book._id, q._id)).data.book)} aria-label="Remove quote"><FiX /></button>
            </div>
          ))}
          <form onSubmit={addQuote} style={{ display: "grid", gap: 8 }}>
            <label className="field"><span className="sr-only">Quote</span><textarea rows={2} placeholder="A line you loved…" value={quote.text} onChange={(e) => setQuote((q) => ({ ...q, text: e.target.value }))} /></label>
            <div style={{ display: "flex", gap: 8 }}>
              <label className="field" style={{ flex: 1 }}><span className="sr-only">Page</span><input type="number" placeholder="Page (optional)" value={quote.page} onChange={(e) => setQuote((q) => ({ ...q, page: e.target.value }))} /></label>
              <button className="btn btn-butter" type="submit">Save</button>
            </div>
          </form>
        </div>

        <div className="card">
          <h3>Notes</h3>
          <Note seed={5} style={{ marginBottom: 10 }} />
          <label className="field"><span className="sr-only">Notes</span>
            <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== (book.notes || "") && save({ notes }, "Notes saved")} placeholder="Thoughts, who recommended it, how it made you feel…" />
          </label>
        </div>

        {book.description && (
          <div className="card">
            <h3>About the book</h3>
            <p className="muted" style={{ lineHeight: 1.6, fontSize: 14 }}>{book.description}</p>
          </div>
        )}
      </div>

      <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 24, color: "#b3412e" }} onClick={remove}><FiTrash2 /> Remove from shelf</button>
      {toastNode}
    </>
  );
}

export default function Page() {
  return <ProtectedRoute><BookPage /></ProtectedRoute>;
}
