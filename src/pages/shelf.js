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

// coloured glassy shelf strips for the genre view
const STRIPS = ["#eaa98d", "#f3d27a", "#9db8a0", "#8ea4d2", "#d7a6c9", "#c9b48a"];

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
      genres: Object.entries(list.reduce((acc, b) => {
        const g = (b.genre || "Other").split(",")[0].trim();
        (acc[g] = acc[g] || []).push(b);
        return acc;
      }, {})).sort((a, b) => b[1].length - a[1].length),
    };
  }, [books]);

  const open = (book) => setPeek(book);
  const onAdded = (book, created) => {
    toast(created ? `“${book.title}” is on your shelf` : "Already on your shelf");
    if (created) {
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
            <button type="button" className={view === "genres" ? "on" : ""} onClick={() => setView("genres")}>Genres</button>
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
      ) : view === "bookcase" ? (
        <>
          <Bookcase books={books} quote={quote} onOpen={open} />
          <Note seed={2} align="right" style={{ marginTop: 14 }} />
        </>
      ) : view === "stack" ? (
        <BookStack books={books} onOpen={open} />
      ) : view === "genres" ? (
        groups.genres.map(([genre, list], i) => (
          <ShelfRow key={genre} title={genre} books={list} onOpen={open} freshId={freshId} strip={STRIPS[i % STRIPS.length]} />
        ))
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
