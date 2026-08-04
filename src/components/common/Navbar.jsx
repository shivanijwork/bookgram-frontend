import { FiBookOpen, FiBookmark, FiHome, FiLogOut, FiMenu, FiPlus, FiUser, FiX } from "react-icons/fi";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = user
    ? [
        { name: "My Library", href: "/library", icon: <FiBookOpen /> },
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
    <header className="sticky top-0 z-50 border-b border-[#d7c0a5] bg-[#fffaf1]/95 backdrop-blur">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href={user ? "/library" : "/"} className="font-clash text-2xl font-semibold uppercase tracking-wide text-dark">
            Bookgram
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <Link key={link.name} href={link.href} className="flex items-center gap-2 font-poppins text-sm text-gray-700 hover:text-[#99627A]">
                {link.icon}{link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {!isLoading && (user ? (
              <>
                <span className="hidden items-center gap-2 font-poppins text-sm text-[#4a2c24] sm:flex"><FiUser />{user.name}</span>
                <button type="button" onClick={handleLogout} className="hidden items-center gap-2 rounded-md border border-[#99627A] px-3 py-2 font-poppins text-sm text-[#643843] transition hover:bg-[#643843] hover:text-white md:flex">
                  <FiLogOut /> Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hidden font-poppins text-sm font-medium text-[#643843] sm:block">Log in</Link>
                <Link href="/signup" className="button text-sm">Sign up</Link>
              </>
            ))}

            <button className="p-2 md:hidden" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Toggle navigation menu">
              {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav className="space-y-2 border-t border-[#d7c0a5] bg-[#fffaf1] px-4 py-4 md:hidden" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <Link key={link.name} href={link.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 font-poppins text-gray-700 hover:bg-[#f1e4d3]">
              {link.icon}{link.name}
            </Link>
          ))}
          {user && <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 font-poppins text-[#643843] hover:bg-[#f1e4d3]"><FiLogOut /> Logout</button>}
          {!user && <Link href="/login" onClick={() => setMenuOpen(false)} className="block rounded-md px-3 py-2 font-poppins text-[#643843]">Log in</Link>}
        </nav>
      )}
    </header>
  );
}
