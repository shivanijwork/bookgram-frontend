import { useRouter } from "next/router";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function Layout({ children }) {
  const router = useRouter();
  const isShelfPage = ["/library", "/tbr", "/reading"].includes(router.pathname);

  return (
    <div className={isShelfPage ? "bookshelf-app" : "vintage-app"}>
      <Navbar />
      <main className={isShelfPage ? "bookshelf-main" : "vintage-main"}>{children}</main>
      {!isShelfPage && <Footer />}
    </div>
  );
}
