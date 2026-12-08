import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { FiBookOpen, FiActivity, FiUser, FiMoon, FiSun } from "react-icons/fi";
import { getTheme, setTheme } from "@/lib/theme";
import ReminderBanner from "./ReminderBanner";
import Note from "./Note";

const LINKS = [
  { href: "/shelf", label: "Shelf", icon: FiBookOpen },
  { href: "/journey", label: "Journey", icon: FiActivity },
  { href: "/settings", label: "Profile", icon: FiUser },
];

// a different closing note on each page
const pathnameSeed = (p) => [...p].reduce((h, c) => h + c.charCodeAt(0), 0) + 40; // +40 keeps it clear of the notes placed in the pages

export function ThemeToggle() {
  const [theme, set] = useState("light");
  useEffect(() => {
    const sync = () => set(getTheme());
    sync();
    window.addEventListener("bookgram:theme", sync);
    return () => window.removeEventListener("bookgram:theme", sync);
  }, []);
  const dark = theme === "dark";
  return (
    <button type="button" className="icon-btn theme-btn" onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "Light mode" : "Dark mode"}>
      {dark ? <FiSun /> : <FiMoon />}
    </button>
  );
}

export function Logo() {
  return <Link href="/" className="logo"><i aria-hidden="true" />bookgram</Link>;
}

// Top bar on laptops, a floating tab bar on phones.
export default function AppShell({ children }) {
  const { pathname } = useRouter();
  const active = (href) => pathname === href || pathname.startsWith(`${href}/`) || (href === "/shelf" && pathname.startsWith("/books"));
  return (
    <div className="shell">
      <header className="topbar">
        <Logo />
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <nav className="nav">
            {LINKS.map((l) => <Link key={l.href} href={l.href} className={active(l.href) ? "active" : ""}>{l.label}</Link>)}
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main className="page"><ReminderBanner />{children}<Note seed={pathnameSeed(pathname)} align="center" style={{ marginTop: 48 }} /></main>
      <nav className="tabbar">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={active(href) ? "active" : ""}><Icon />{label}</Link>
        ))}
      </nav>
    </div>
  );
}
