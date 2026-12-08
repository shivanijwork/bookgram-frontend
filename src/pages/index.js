import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/common/AppShell";
import BookStack from "@/components/books/BookStack";

// a demo pile for the landing page (drawn spines, like the real app makes)
const DEMO = [
  { title: "The Midnight Library", author: "Matt Haig", spineColor: "#27365a", textColor: "#fbf6ec", pageCount: 304 },
  { title: "Ikigai", author: "Héctor García", spineColor: "#e9a7a0", textColor: "#3a1f22", pageCount: 208 },
  { title: "Atomic Habits", author: "James Clear", spineColor: "#f3d27a", textColor: "#1d1b26", pageCount: 320 },
  { title: "The Alchemist", author: "Paulo Coelho", spineColor: "#d8743c", textColor: "#fbf6ec", pageCount: 197 },
  { title: "Normal People", author: "Sally Rooney", spineColor: "#9db8a0", textColor: "#1d1b26", pageCount: 266 },
  { title: "Pride and Prejudice", author: "Jane Austen", spineColor: "#7d2f3a", textColor: "#fbf6ec", pageCount: 432 },
];

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  useEffect(() => { if (!isLoading && isAuthenticated) router.replace("/shelf"); }, [isAuthenticated, isLoading, router]);

  return (
    <div style={{ background: "var(--cream)" }}>
      <header className="topbar" style={{ background: "transparent", borderBottom: 0, position: "absolute", width: "100%" }}>
        <Logo />
        <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
      </header>
      <section className="landing">
        <div>
          <span className="chip" style={{ marginBottom: 18 }}>📚 Your reading life, beautifully shelved</span>
          <h1>No bookshelf?<br /><em>Build one</em> here.</h1>
          <p className="lead">Search any book and it lands on your shelf with its cover. Track what you&apos;re reading, keep a daily reading streak, and share your library with one link.</p>
          <div className="cta">
            <Link href="/signup" className="btn btn-dark">Start my shelf, it&apos;s free</Link>
            <Link href="/login" className="btn btn-ghost">I have an account</Link>
          </div>
          <div className="ticks"><span>✦ No photos needed</span><span>🔥 Reading streaks</span><span>✨ Year in books</span></div>
        </div>
        <div className="landing-art">
          <div className="ribbon" />
          <p className="label">On my<br />shelf now</p>
          <BookStack books={DEMO} />
        </div>
      </section>
    </div>
  );
}
