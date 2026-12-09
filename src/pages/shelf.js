import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { FiPlus } from "react-icons/fi";
import { PiFireFill } from "react-icons/pi";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ShelfRow from "@/components/books/ShelfRow";
import BookStack from "@/components/books/BookStack";
import SearchSheet from "@/components/books/SearchSheet";
import BookPeek from "@/components/books/BookPeek";
import Bookcase from "@/components/books/Bookcase";
import { useQuote } from "@/lib/quotes";
import Quote from "@/components/common/Quote";
import Note from "@/components/common/Note";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/context/AuthContext";
import { booksApi, journeyApi } from "@/lib/api";
import { playThump } from "@/lib/sound";

const STATUS_FILTERS = [["all", "All"], ["reading", "Reading now"], ["tbr", "Want to read"], ["read", "Finished"], ["fav", "Favourites"]];
const genreOf = (b) => (b.genre || "Other").split(",")[0].trim();

function Shelf() {
  const router = useRouter();
  const { user } = useAuth();
  const [books, setBooks] = useState(null);
  const [streak, setStreak] = useState(null);
  const [view, setView] = useState("bookcase");
  const quote = useQuote();
  const [adding, setAdding] = useState(false);
  const [peek, setPeek] = useState(null);
  const [freshId, setFreshId] = useState(null);
  const [status, setStatus] = useState("all");
  const [genre, setGenre] = useState("all");
  const [toast, toastNode] = useToast();

  const load = useCallback(async () => {
    const [b, s] = await Promise.all([booksApi.list({ sort: "newest" }), journeyApi.streak().catch(() => null)]);
    setBooks(b.data.books);
    if (s) setStreak(s.data);
  }, []);
  // fetching on mount: the state is set after the request resolves, not synchronously
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load().catch((e) => toast(e.message)); }, [load, toast]);
  const sheetOpen = adding || Boolean(router.query.add);

  const groups = useMemo(() => {
    const list = books || [];
    return {
      reading: list.filter((b) => b.status === "reading"),
      tbr: list.filter((b) => b.status === "tbr"),
      read: list.filter((b) => b.status === "read").sort((a, b) => new Date(b.finishedAt || 0) - new Date(a.finishedAt || 0)),
      fav: list.filter((b) => b.favourite),
      // genres with how many books each, most first
      genres: Object.entries(list.reduce((acc, b) => ({ ...acc, [genreOf(b)]: (acc[genreOf(b)] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]),
    };
  }, [books]);

  // the bookcase and stack show only what the filters let through
  const filtered = useMemo(() => (books || []).filter((b) => (
    (status === "all" || (status === "fav" ? b.favourite : b.status === status)) && (genre === "all" || genreOf(b) === genre)
  )), [books, status, genre]);

  const open = (book) => setPeek(book);
  const onAdded = (book, created) => {
    toast(created ? `“${book.title}” is on your shelf` : "Already on your shelf");
    if (created) {
      // close the search so you can watch the book land on the shelf
      setAdding(false);
      if (router.query.add) router.replace("/shelf", undefined, { shallow: true });
      setBooks((list) => [book, ...(list || [])]);
      setFreshId(book._id);
      setTimeout(playThump, 520); // when the falling book hits the shelf
    }
  };

  const first = (user?.name || "").split(" ")[0];
  return (
    <>
      <div className="shelf-head">
        <div>
          <p className="muted" style={{ marginBottom: 8 }}>Hi {first}</p>
          <h1>Your <em>shelf</em></h1>
          <Note seed={1} style={{ marginTop: 10 }} />
        </div>
        <div className="shelf-tools">
          {streak && <span className="chip chip-flame"><PiFireFill /> {streak.current} day{streak.current === 1 ? "" : "s"}</span>}
          <span className="chip">{books?.length ?? "…"} books</span>
          <div className="toggle" role="tablist">
            <button type="button" className={view === "bookcase" ? "on" : ""} onClick={() => setView("bookcase")}>Bookcase</button>
            <button type="button" className={view === "shelves" ? "on" : ""} onClick={() => setView("shelves")}>Shelves</button>
            <button type="button" className={view === "stack" ? "on" : ""} onClick={() => setView("stack")}>Stack</button>
          </div>
        </div>
      </div>

      {!books ? <div className="center"><div className="spinner" /></div> : books.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 22px" }}>
          <h2 style={{ fontSize: 30 }}>An empty shelf, for now.</h2>
          <p className="muted" style={{ margin: "10px 0 22px" }}>Search the first book you love. The cover comes with it.</p>
          <Quote offset={0} style={{ margin: "0 auto 24px" }} />
          <button className="btn btn-dark" type="button" onClick={() => setAdding(true)}><FiPlus /> Add your first book</button>
        </div>
      ) : view === "bookcase" || view === "stack" ? (
        <>
          <div className="filters">
            <div className="filter-chips" role="group" aria-label="Show">
              {STATUS_FILTERS.map(([id, label]) => (
                <button key={id} type="button" className={status === id ? "on" : ""} onClick={() => setStatus(id)}>{label}</button>
              ))}
            </div>
            {groups.genres.length > 1 && (
              <div className="filter-chips filter-genres" role="group" aria-label="Genre">
                <button type="button" className={genre === "all" ? "on" : ""} onClick={() => setGenre("all")}>All genres</button>
                {groups.genres.map(([g, n]) => (
                  <button key={g} type="button" className={genre === g ? "on" : ""} onClick={() => setGenre(g)}>{g} <span>{n}</span></button>
                ))}
              </div>
            )}
          </div>
          {filtered.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
              <p>No books match these filters.</p>
              <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 14 }} onClick={() => { setStatus("all"); setGenre("all"); }}>Show all books</button>
            </div>
          ) : view === "stack" ? <BookStack books={filtered} onOpen={open} /> : <Bookcase books={filtered} quote={quote} onOpen={open} />}
          <Note seed={2} align="right" style={{ marginTop: 14 }} />
        </>
      ) : (
        <>
          <Quote offset={3} />
          <ShelfRow title="Currently reading" books={groups.reading} showProgress onOpen={open} freshId={freshId} note={10} emptyText="Nothing open right now. Pick one from Want to read." />
          <ShelfRow title="Want to read" books={groups.tbr} onOpen={open} freshId={freshId} note={11} emptyText="Your TBR is empty (impressive)." />
          <ShelfRow title="Finished" books={groups.read} onOpen={open} freshId={freshId} note={12} emptyText="Finished books land here." />
          {groups.fav.length > 0 && <ShelfRow title="Favourites" books={groups.fav} onOpen={open} />}
        </>
      )}

      <button className="btn btn-dark fab" type="button" onClick={() => setAdding(true)}><FiPlus /> Add books</button>
      {sheetOpen && <SearchSheet onClose={() => { setAdding(false); if (router.query.add) router.replace("/shelf", undefined, { shallow: true }); }} onAdded={onAdded} />}
      {peek && <BookPeek book={peek} onClose={() => setPeek(null)} onOpenPage={() => router.push(`/books/${peek._id}`)} />}
      {toastNode}
    </>
  );
}

export default function ShelfPage() {
  return <ProtectedRoute><Shelf /></ProtectedRoute>;
}
