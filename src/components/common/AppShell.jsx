import Link from "next/link";
import { useRouter } from "next/router";
import { FiBookOpen, FiActivity, FiUser } from "react-icons/fi";

const LINKS = [
  { href: "/shelf", label: "Shelf", icon: FiBookOpen },
  { href: "/journey", label: "Journey", icon: FiActivity },
  { href: "/settings", label: "Profile", icon: FiUser },
];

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
        <nav className="nav">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className={active(l.href) ? "active" : ""}>{l.label}</Link>)}
        </nav>
      </header>
      <main className="page">{children}</main>
      <nav className="tabbar">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={active(href) ? "active" : ""}><Icon />{label}</Link>
        ))}
      </nav>
    </div>
  );
}
