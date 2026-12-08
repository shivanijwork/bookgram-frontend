import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { PiFireFill } from "react-icons/pi";
import { Logo } from "@/components/common/AppShell";
import BookStack from "@/components/books/BookStack";
import BookPeek from "@/components/books/BookPeek";
import ShelfRow from "@/components/books/ShelfRow";
import Week from "@/components/journey/Week";
import Note from "@/components/common/Note";
import Bookcase from "@/components/books/Bookcase";
import { useQuote } from "@/lib/quotes";
import { profileApi } from "@/lib/api";

// Someone's shelf, open to anyone (only when they've made it public).
export default function PublicShelf() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [view, setView] = useState("bookcase");
  const quote = useQuote(2);
  const [peek, setPeek] = useState(null);

  useEffect(() => {
    if (!router.query.username) return;
    profileApi.public(router.query.username).then((r) => setData(r.data)).catch((e) => setError(e.message));
  }, [router.query.username]);

  if (error) return <div className="center" style={{ textAlign: "center" }}><div><h1 style={{ fontSize: 34 }}>This shelf is private</h1><p className="muted" style={{ margin: "10px 0 20px" }}>{error}</p><Link href="/" className="btn btn-dark">Make your own shelf</Link></div></div>;
  if (!data) return <div className="center"><div className="spinner" /></div>;

  const { user, books, streak, readThisYear } = data;
  const by = (s) => books.filter((b) => b.status === s);
  return (
    <div className="shell">
      <Head><title>{`${user.name}'s shelf · Bookgram`}</title></Head>
      <header className="topbar"><Logo /><Link href="/signup" className="btn btn-dark btn-sm">Make your own shelf</Link></header>
      <main className="page">
        <div className="shelf-head">
          <div>
            <p className="muted" style={{ marginBottom: 8 }}>@{user.username}</p>
            <h1>{user.name.split(" ")[0]}&apos;s <em>shelf</em></h1>
            {user.bio && <p className="muted" style={{ marginTop: 10 }}>{user.bio}</p>}
          </div>
          <div className="shelf-tools">
            <span className="chip chip-flame"><PiFireFill /> {streak.current} day streak</span>
            <span className="chip">{readThisYear}{user.readingGoal ? ` / ${user.readingGoal}` : ""} books this year</span>
            <div className="toggle">
              <button type="button" className={view === "bookcase" ? "on" : ""} onClick={() => setView("bookcase")}>Bookcase</button>
              <button type="button" className={view === "stack" ? "on" : ""} onClick={() => setView("stack")}>Stack</button>
              <button type="button" className={view === "shelves" ? "on" : ""} onClick={() => setView("shelves")}>Shelves</button>
            </div>
          </div>
        </div>
        <div className="card" style={{ marginBottom: 26, maxWidth: 520 }}><p style={{ fontWeight: 600 }}>This week</p><Week week={streak.week} /><Note seed={9} style={{ marginTop: 12 }} /></div>
        {view === "bookcase" ? <Bookcase books={books} quote={quote} onOpen={setPeek} /> : view === "stack" ? <BookStack books={books} onOpen={setPeek} /> : (
          <>
            <ShelfRow title="Currently reading" books={by("reading")} showProgress onOpen={setPeek} emptyText="Nothing right now." />
            <ShelfRow title="Finished" books={by("read")} onOpen={setPeek} emptyText="—" />
            <ShelfRow title="Want to read" books={by("tbr")} onOpen={setPeek} emptyText="—" />
          </>
        )}
      </main>
      {peek && <BookPeek book={peek} onClose={() => setPeek(null)} />}
    </div>
  );
}
