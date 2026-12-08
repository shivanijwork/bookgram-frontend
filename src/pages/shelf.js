import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { FiPlus } from "react-icons/fi";
import { PiFireFill } from "react-icons/pi";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ShelfRow from "@/components/books/ShelfRow";
import BookStack from "@/components/books/BookStack";
import SearchSheet from "@/components/books/SearchSheet";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/context/AuthContext";
import { booksApi, journeyApi } from "@/lib/api";

function Shelf() {
  const router = useRouter();
  const { user } = useAuth();
  const [books, setBooks] = useState(null);
  const [streak, setStreak] = useState(null);
  const [view, setView] = useState("shelves");
  const [adding, setAdding] = useState(false);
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
    };
  }, [books]);

  const open = (book) => router.push(`/books/${book._id}`);
  const onAdded = (book, created) => {
    toast(created ? `“${book.title}” is on your shelf` : "Already on your shelf");
    if (created) setBooks((list) => [book, ...(list || [])]);
  };

  const first = (user?.name || "").split(" ")[0];
  return (
    <>
      <div className="shelf-head">
        <div>
          <p className="muted" style={{ marginBottom: 8 }}>Hi {first}</p>
          <h1>Your <em>shelf</em></h1>
        </div>
        <div className="shelf-tools">
          {streak && <span className="chip chip-flame"><PiFireFill /> {streak.current} day{streak.current === 1 ? "" : "s"}</span>}
          <span className="chip">{books?.length ?? "…"} books</span>
          <div className="toggle" role="tablist">
            <button type="button" className={view === "shelves" ? "on" : ""} onClick={() => setView("shelves")}>Shelves</button>
            <button type="button" className={view === "stack" ? "on" : ""} onClick={() => setView("stack")}>Stack</button>
          </div>
        </div>
      </div>

      {!books ? <div className="center"><div className="spinner" /></div> : books.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 22px" }}>
          <h2 style={{ fontSize: 30 }}>An empty shelf, for now.</h2>
          <p className="muted" style={{ margin: "10px 0 22px" }}>Search the first book you love. The cover comes with it.</p>
          <button className="btn btn-dark" type="button" onClick={() => setAdding(true)}><FiPlus /> Add your first book</button>
        </div>
      ) : view === "stack" ? (
        <BookStack books={books} onOpen={open} />
      ) : (
        <>
          <ShelfRow title="Currently reading" books={groups.reading} showProgress onOpen={open} emptyText="Nothing open right now. Pick one from Want to read." />
          <ShelfRow title="Want to read" books={groups.tbr} onOpen={open} emptyText="Your TBR is empty (impressive)." />
          <ShelfRow title="Finished" books={groups.read} onOpen={open} emptyText="Finished books land here." />
          {groups.fav.length > 0 && <ShelfRow title="Favourites" books={groups.fav} onOpen={open} />}
        </>
      )}

      <button className="btn btn-dark fab" type="button" onClick={() => setAdding(true)}><FiPlus /> Add books</button>
      {sheetOpen && <SearchSheet onClose={() => { setAdding(false); if (router.query.add) router.replace("/shelf", undefined, { shallow: true }); }} onAdded={onAdded} />}
      {toastNode}
    </>
  );
}

export default function ShelfPage() {
  return <ProtectedRoute><Shelf /></ProtectedRoute>;
}
