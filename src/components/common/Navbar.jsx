import { FiBookOpen, FiBookmark, FiHome, FiLogOut, FiMenu, FiPlus, FiX } from "react-icons/fi";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const isShelfPage = Boolean(user) && ["/library", "/tbr", "/reading"].includes(router.pathname);
  const navLinks = user
    ? [
        { name: "Library", href: "/library", icon: <FiBookOpen /> },
        { name: "TBR", href: "/tbr", icon: <FiBookmark /> },
        { name: "Reading", href: "/reading", icon: <FiBookOpen /> },
        { name: "Add Book", href: "/add-book", icon: <FiPlus /> },
      ]
    : [{ name: "Home", href: "/", icon: <FiHome /> }];

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    await router.push("/login");
  };

  return (
    <header className={isShelfPage ? "shelf-header" : "sticky top-0 z-50 border-b border-[#d7c0a5] bg-[#fffaf1]/95 backdrop-blur"}>
      <div className={isShelfPage ? "shelf-header__inner" : "container mx-auto px-4"}>
        <div className={isShelfPage ? "shelf-header__row" : "flex h-16 items-center justify-between"}>
          <Link href={user ? "/library" : "/"} className={isShelfPage ? "shelf-brand" : "font-clash text-2xl font-semibold uppercase tracking-wide text-dark"}>
            {isShelfPage && <FiBookOpen aria-hidden="true" />}{isShelfPage ? "The Book Nook" : "Bookgram"}
          </Link>

          <nav className={isShelfPage ? "shelf-nav" : "hidden items-center gap-6 md:flex"} aria-label="Primary navigation">
            {navLinks.map((link) => <Link key={link.name} href={link.href} className={isShelfPage ? `shelf-nav__link ${router.pathname === link.href ? "is-active" : ""}` : "flex items-center gap-2 font-poppins text-sm text-gray-700 hover:text-[#99627A]"}>{!isShelfPage && link.icon}{link.name}</Link>)}
          </nav>

          <div className={isShelfPage ? "shelf-account" : "flex items-center gap-3"}>
            {!isLoading && (user ? (
              <>
                {!isShelfPage && <span className="hidden font-poppins text-sm text-[#4a2c24] sm:block">{user.name}</span>}
                <button type="button" onClick={handleLogout} className={isShelfPage ? "shelf-logout" : "hidden items-center gap-2 rounded-md border border-[#99627A] px-3 py-2 font-poppins text-sm text-[#643843] transition hover:bg-[#643843] hover:text-white md:flex"} aria-label="Log out"><FiLogOut /><span>{isShelfPage ? "Exit" : "Logout"}</span></button>
              </>
            ) : (
              <><Link href="/login" className="hidden font-poppins text-sm font-medium text-[#643843] sm:block">Log in</Link><Link href="/signup" className="button text-sm">Sign up</Link></>
            ))}
            <button className={isShelfPage ? "shelf-menu-button" : "p-2 md:hidden"} type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Toggle navigation menu">{menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}</button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav className={isShelfPage ? "shelf-mobile-nav" : "space-y-2 border-t border-[#d7c0a5] bg-[#fffaf1] px-4 py-4 md:hidden"} aria-label="Mobile navigation">
          {navLinks.map((link) => <Link key={link.name} href={link.href} onClick={() => setMenuOpen(false)} className={isShelfPage ? "" : "flex items-center gap-2 rounded-md px-3 py-2 font-poppins text-gray-700 hover:bg-[#f1e4d3]"}>{link.icon}{link.name}</Link>)}
          {user && <button type="button" onClick={handleLogout}><FiLogOut /> Logout</button>}
          {!user && <Link href="/login" onClick={() => setMenuOpen(false)}>Log in</Link>}
        </nav>
      )}
    </header>
  );
}
