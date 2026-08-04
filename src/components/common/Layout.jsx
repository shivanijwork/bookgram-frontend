import { useRouter } from "next/router";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function Layout({ children }) {
  const router = useRouter();
  const isShelfPage = ["/library", "/tbr", "/reading"].includes(router.pathname);

  return (
    <div className={isShelfPage ? "bookshelf-app" : "min-h-screen flex flex-col bg-[#f7f0e6]"}>
      <Navbar />
      <main className={isShelfPage ? "bookshelf-main" : "flex-grow px-4 py-6 sm:px-6"}>{children}</main>
      {!isShelfPage && <Footer />}
    </div>
  );
}
