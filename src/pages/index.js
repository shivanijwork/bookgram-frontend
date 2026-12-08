import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FiArrowRight, FiSearch, FiLink, FiBookOpen } from "react-icons/fi";
import { PiFireFill } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/common/AppShell";
import BookStack from "@/components/books/BookStack";
import Cover from "@/components/books/Cover";
import { showcaseApi } from "@/lib/api";
import Quote from "@/components/common/Quote";
import Note from "@/components/common/Note";

// demo books for the landing page (drawn the same way the app draws real ones)
const DEMO = [
  { title: "The Midnight Library", author: "Matt Haig", spineColor: "#27365a", textColor: "#fbf6ec", pageCount: 304 },
  { title: "Ikigai", author: "Héctor García", spineColor: "#e9a7a0", textColor: "#3a1f22", pageCount: 208 },
  { title: "Atomic Habits", author: "James Clear", spineColor: "#f3d27a", textColor: "#1d1b26", pageCount: 320 },
  { title: "The Alchemist", author: "Paulo Coelho", spineColor: "#d8743c", textColor: "#fbf6ec", pageCount: 197 },
  { title: "Normal People", author: "Sally Rooney", spineColor: "#9db8a0", textColor: "#1d1b26", pageCount: 266 },
  { title: "Pride and Prejudice", author: "Jane Austen", spineColor: "#7d2f3a", textColor: "#fbf6ec", pageCount: 432 },
  { title: "Little Women", author: "Louisa May Alcott", spineColor: "#c9b8e0", textColor: "#2a2140", pageCount: 449 },
];
const MORE = [
  { title: "Educated", author: "Tara Westover", spineColor: "#e8dcc4", textColor: "#2b2620" },
  { title: "Sapiens", author: "Yuval Noah Harari", spineColor: "#b84a3a", textColor: "#fbf6ec" },
  { title: "Circe", author: "Madeline Miller", spineColor: "#1f3b38", textColor: "#f3d27a" },
  { title: "Verity", author: "Colleen Hoover", spineColor: "#2b2b2f", textColor: "#f2c3c3" },
  { title: "The Hobbit", author: "J.R.R. Tolkien", spineColor: "#5c7a4e", textColor: "#fbf6ec" },
  { title: "Becoming", author: "Michelle Obama", spineColor: "#dfe6ee", textColor: "#1d2a44" },
];
const WEEK = [["Mon", 1], ["Tue", 1], ["Wed", 0], ["Thu", 1], ["Fri", 1], ["Sat", 1], ["Sun", 1]];

// a believable reading year for the heatmap preview (fixed, so the page looks the same every visit)
const HEAT = Array.from({ length: 26 * 7 }, (_, i) => {
  const v = (Math.sin(i * 1.7) + Math.cos(i * 0.31) + 1.4) / 3.4;
  return v < 0.28 ? "" : v < 0.45 ? "l1" : v < 0.62 ? "l2" : v < 0.8 ? "l3" : "l4";
});

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  // real covers for well-known books; the drawn demo books show until they arrive (or if the request fails)
  const [real, setReal] = useState(null);
  useEffect(() => { if (!isLoading && isAuthenticated) router.replace("/shelf"); }, [isAuthenticated, isLoading, router]);
  useEffect(() => {
    let alive = true;
    showcaseApi.get().then((r) => { if (alive && r.data.books.length >= 6) setReal(r.data.books); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  // stable ids per slot, so swapping the drawn books for real ones doesn't restart the animations
  const top = (real ? real.slice(0, 7) : DEMO).map((b, i) => ({ ...b, _id: `slot-${i}` }));
  const rest = real ? real.slice(7) : MORE;
  const all = [...top, ...rest];

  return (
    <div className="home">
      <header className="home-nav">
        <Logo />
        <nav>
          <a href="#how">How it works</a>
          <a href="#streak">Streaks</a>
          <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
          <Link href="/signup" className="btn btn-dark btn-sm">Start free</Link>
        </nav>
      </header>

      {/* 1. hero */}
      <section className="home-hero">
        <div className="home-hero__copy">
          <span className="eyebrow">A bookshelf for people without one</span>
          <h1>Your reading life,<br /><em>beautifully</em> shelved.</h1>
          <p className="lead">Search any book and it lands on your shelf with its cover. Track what you&apos;re reading, keep a daily reading streak, and share your whole library with one link.</p>
          <div className="cta">
            <Link href="/signup" className="btn btn-dark btn-lg">Start my shelf <FiArrowRight /></Link>
            <Link href="/login" className="btn btn-ghost btn-lg">I have an account</Link>
          </div>
          <p className="small-print">Free. No photos to take. Works on your phone.</p>
          <Note seed={15} style={{ marginTop: 22 }} />
        </div>
        <div className="home-hero__art">
          <div className="ribbon" />
          <p className="label">On my<br />shelf now</p>
          <BookStack books={top} />
        </div>
      </section>

      {/* 2. moving strip of covers */}
      <section className="cover-strip" aria-hidden="true">
        <div className="cover-strip__track">
          {[...all, ...all].map((b, i) => <Cover key={i} book={b} />)}
        </div>
      </section>

      {/* 3. how it works */}
      <section className="home-section" id="how">
        <span className="eyebrow">How it works</span>
        <h2>Three taps from<br />&ldquo;I read that&rdquo; to a full shelf.</h2>
        <div className="steps">
          <article className="step">
            <b>01</b>
            <FiSearch className="step-icon" />
            <h3>Search it</h3>
            <p>Type a title or an author. The cover, page count and details come in on their own.</p>
            <Note seed={17} style={{ marginTop: 14 }} />
          </article>
          <article className="step" style={{ background: "var(--peach-soft)" }}>
            <b>02</b>
            <FiBookOpen className="step-icon" />
            <h3>Shelve it</h3>
            <p>Reading now, want to read, or finished. Every book gets its own spine, coloured from its cover.</p>
            <Note seed={18} style={{ marginTop: 14 }} />
          </article>
          <article className="step" style={{ background: "var(--butter-soft)" }}>
            <b>03</b>
            <PiFireFill className="step-icon" />
            <h3>Keep the streak</h3>
            <p>Log the pages you read each day. Watch the streak grow and the year fill up.</p>
            <Note seed={19} style={{ marginTop: 14 }} />
          </article>
        </div>
      </section>

      {/* quote band */}
      <section className="quote-band">
        <Quote offset={1} className="big-quote" />
      </section>

      {/* 4. shelf preview */}
      <section className="home-split">
        <div>
          <span className="eyebrow">Your shelf</span>
          <h2>Every book you love,<br />finally in one place.</h2>
          <Note seed={20} style={{ marginTop: 6, marginBottom: 6 }} />
          <p className="lead">Currently reading, next up, finished, favourites. Tap a book to rate it, save the lines you loved and see how far you&apos;ve got.</p>
        </div>
        <div className="mini-shelf card">
          <p className="mini-title">Currently reading</p>
          <div className="ledge-wrap">
            <div className="ledge" style={{ minHeight: 0 }}>
              {top.slice(0, 3).map((b, i) => (
                <div key={b.title} className="shelf-book">
                  <Cover book={b} />
                  <div className="progress"><i style={{ width: `${[64, 22, 85][i]}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <p className="mini-title" style={{ marginTop: 26 }}>Finished</p>
          <div className="ledge-wrap">
            <div className="ledge" style={{ minHeight: 0 }}>
              {(rest.length >= 5 ? rest : all.slice(-5)).slice(0, 5).map((b) => <div key={b.title} className="shelf-book"><Cover book={b} /></div>)}
            </div>
          </div>
        </div>
      </section>

      {/* 5. streak */}
      <section className="home-band" id="streak">
        <div className="home-band__inner">
          <div>
            <span className="eyebrow" style={{ color: "var(--butter)" }}>Reading streaks</span>
            <h2>A little every day<br />adds up to a <em>lot</em> of books.</h2>
            <p className="lead" style={{ color: "#c9cfe0" }}>Log your pages in one tap. Keep the streak alive, and look back at a whole year of reading days.</p>
            <Note seed={21} style={{ marginTop: 18, color: "#c9cfe0" }} />
          </div>
          <div className="streak-demo">
            <div className="streak-demo__top">
              <div className="streak-demo__num"><PiFireFill /> 12</div>
              <div><b>day streak</b><p>Longest: 31 days</p></div>
            </div>
            <div className="week">
              {WEEK.map(([d, on], i) => <div key={d} style={{ color: "#c9cfe0" }}>{d}<i className={`${on ? "done" : ""} ${i === 6 ? "today" : ""}`}>{i + 8}</i></div>)}
            </div>
            <div className="heatmap" style={{ marginTop: 18 }}>{HEAT.map((l, i) => <i key={i} className={l} />)}</div>
          </div>
        </div>
      </section>

      {/* 6. year card + share */}
      <section className="home-split">
        <div className="year-card" style={{ maxWidth: 420 }}>
          <div className="ribbon" />
          <p style={{ fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase", opacity: 0.7 }}>Bookgram · 2026</p>
          <h2 style={{ marginTop: 10 }}>Your year<br />in <em>books</em></h2>
          <div style={{ display: "flex", gap: 26, marginTop: 18 }}>
            <div><div className="big">34</div><p style={{ opacity: 0.75, fontSize: 13 }}>books</p></div>
            <div><div className="big">9,812</div><p style={{ opacity: 0.75, fontSize: 13 }}>pages</p></div>
          </div>
          <div className="covers">{all.slice(0, 10).map((b) => <Cover key={b.title} book={b} />)}</div>
        </div>
        <div>
          <span className="eyebrow">Year in books</span>
          <h2>Made to be shared.</h2>
          <p className="lead">Your books read, pages turned, favourite genre and longest read, in one card that looks good on your story.</p>
          <div className="share-link"><FiLink /> bookgram.app/<b>@yourname</b></div>
          <p className="small-print" style={{ marginTop: 10 }}>Your shelf stays private until you choose to share it.</p>
          <Note seed={22} style={{ marginTop: 20 }} />
        </div>
      </section>

      {/* 7. final call */}
      <section className="home-final">
        <h2>Your books deserve<br />a <em>shelf.</em></h2>
        <Link href="/signup" className="btn btn-butter btn-lg">Start my shelf <FiArrowRight /></Link>
        <Note seed={23} align="center" style={{ marginTop: 26 }} />
      </section>

      <footer className="home-footer">
        <Logo />
        <Quote offset={5} className="footer-quote" />
        <p className="muted">Covers and details from Google Books, Apple Books and Open Library.</p>
      </footer>
    </div>
  );
}
