import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { PiFireFill } from "react-icons/pi";
import Cover from "@/components/books/Cover";
import Week from "@/components/journey/Week";
import Heatmap from "@/components/journey/Heatmap";
import Quote from "@/components/common/Quote";
import Note from "@/components/common/Note";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/context/AuthContext";
import { booksApi, journeyApi } from "@/lib/api";
import { downloadYearCard } from "@/lib/storyImage";
import { FiDownload } from "react-icons/fi";

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

function Journey() {
  const { user } = useAuth();
  const [streak, setStreak] = useState(null);
  const [stats, setStats] = useState(null);
  const [reading, setReading] = useState([]);
  const [log, setLog] = useState({ bookId: "", pages: "" });
  const [toast, toastNode] = useToast();
  const year = new Date().getFullYear();

  const load = useCallback(async () => {
    const [s, st, b] = await Promise.all([journeyApi.streak(), journeyApi.stats(year), booksApi.list({ status: "reading" })]);
    setStreak(s.data);
    setStats(st.data);
    setReading(b.data.books);
    setLog((l) => ({ ...l, bookId: l.bookId || b.data.books[0]?._id || "" }));
  }, [year]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount; state is set when the request resolves
  useEffect(() => { load().catch((e) => toast(e.message)); }, [load, toast]);

  const submit = async (e) => {
    e.preventDefault();
    const pages = Number(log.pages);
    if (!pages) return toast("How many pages?");
    try {
      const r = await journeyApi.log({ bookId: log.bookId || undefined, pages });
      setStreak(r.data.streak);
      setLog((l) => ({ ...l, pages: "" }));
      toast(`Logged. ${r.data.streak.current}-day streak`);
      setStats((await journeyApi.stats(year)).data);
    } catch (err) { toast(err.message); }
    return undefined;
  };

  if (!streak || !stats) return <div className="center"><div className="spinner" /></div>;
  const goal = stats.goal || user?.readingGoal || 0;
  const goalPct = goal ? Math.min(100, Math.round((stats.booksRead / goal) * 100)) : 0;
  const maxMonth = Math.max(1, ...stats.monthly);

  return (
    <>
      <div className="shelf-head"><div><p className="muted" style={{ marginBottom: 8 }}>Your reading journey</p><h1>Keep the <em>streak</em> going</h1></div></div>
      <Quote offset={8} />

      <div className="cards" style={{ marginTop: 0 }}>
        <div className="card flame-card">
          <div className="flame-num"><PiFireFill style={{ fontSize: ".55em", color: "var(--flame)", verticalAlign: "middle", marginRight: 4 }} />{streak.current}<small>day streak</small></div>
          <div>
            <p style={{ fontWeight: 600 }}>{streak.readToday ? "You read today. Streak safe." : streak.current ? `Read a little today to keep your ${streak.current}-day streak` : "Read a few pages today to start a streak"}</p>
            <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>Longest: {streak.longest} days · {streak.totalDays} reading days in total</p>
            <Week week={streak.week} />
            <Note seed={6} style={{ marginTop: 14 }} />
          </div>
        </div>

        <form className="card" onSubmit={submit}>
          <h3>Log today&apos;s pages</h3>
          {reading.length > 0 && (
            <label className="field">Book
              <select value={log.bookId} onChange={(e) => setLog((l) => ({ ...l, bookId: e.target.value }))}>
                {reading.map((b) => <option key={b._id} value={b._id}>{b.title}</option>)}
                <option value="">Something else</option>
              </select>
            </label>
          )}
          <label className="field" style={{ marginTop: 10 }}>Pages read today
            <input type="number" min="1" max="2000" inputMode="numeric" value={log.pages} onChange={(e) => setLog((l) => ({ ...l, pages: e.target.value }))} placeholder="e.g. 25" />
          </label>
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            {[10, 20, 50].map((n) => <button key={n} type="button" className="btn btn-ghost btn-sm" onClick={() => setLog((l) => ({ ...l, pages: String(n) }))}>+{n}</button>)}
          </div>
          <button className="btn btn-dark" type="submit" style={{ width: "100%", marginTop: 14 }}><PiFireFill /> Log it</button>
          <Note seed={16} align="center" style={{ marginTop: 12 }} />
        </form>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <h3>Your year in reading days</h3>
        <Heatmap days={streak.heatmap} />
        <Note seed={7} align="right" style={{ marginTop: 12 }} />
      </div>

      <div className="cards">
        <div className="card">
          <h3>{year} so far</h3>
          <div style={{ display: "flex", gap: 18, alignItems: "center", marginBottom: 16 }}>
            <div className="ring" style={{ "--p": goalPct }}><div>{stats.booksRead}<small>{goal ? `of ${goal} books` : "books"}</small></div></div>
            <p className="muted" style={{ fontSize: 14 }}>{goal ? `${goalPct}% of your ${goal}-book goal` : "Set a yearly goal in Profile"}</p>
          </div>
          <div className="stat-grid">
            <div className="stat"><b>{(stats.pagesFromBooks || 0).toLocaleString()}</b><span>pages in finished books</span></div>
            <div className="stat"><b>{stats.daysRead}</b><span>days you read</span></div>
            <div className="stat"><b className="small">{(stats.topGenre || "None yet").split(",")[0]}</b><span>top genre</span></div>
            <div className="stat"><b>{stats.averageRating ?? "—"}</b><span>average rating</span></div>
          </div>
          <div className="bars" style={{ marginTop: 18 }}>
            {stats.monthly.map((n, i) => <div key={i}><i style={{ height: `${(n / maxMonth) * 80}%` }} title={`${n} books`} />{MONTHS[i]}</div>)}
          </div>
        </div>

        <div className="year-card">
          <div className="ribbon" />
          <p style={{ fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase", opacity: .7 }}>Bookgram · {year}</p>
          <h2 style={{ marginTop: 10 }}>{user?.name?.split(" ")[0]}&apos;s year<br />in <em>books</em></h2>
          <div style={{ display: "flex", gap: 26, marginTop: 18 }}>
            <div><div className="big">{stats.booksRead}</div><p style={{ opacity: .75, fontSize: 13 }}>books</p></div>
            <div><div className="big">{streak.longest}</div><p style={{ opacity: .75, fontSize: 13 }}>day best streak</p></div>
          </div>
          {stats.longestBook && <p style={{ marginTop: 14, fontSize: 14, opacity: .85 }}>Longest read: <i>{stats.longestBook.title}</i> ({stats.longestBook.pageCount} pages)</p>}
          <div className="covers">{stats.books.slice(-14).map((b) => <Cover key={b._id} book={b} />)}</div>
          <button type="button" className="btn btn-butter btn-sm" style={{ marginTop: 22 }}
            onClick={() => downloadYearCard({ name: user?.name?.split(" ")[0] || "My", year, booksRead: stats.booksRead, pages: stats.pagesFromBooks || 0, bestStreak: streak.longest, longestBook: stats.longestBook, books: stats.books })}>
            <FiDownload /> Download for story
          </button>
        </div>
      </div>
      {toastNode}
    </>
  );
}

export default function JourneyPage() {
  return <ProtectedRoute><Journey /></ProtectedRoute>;
}
