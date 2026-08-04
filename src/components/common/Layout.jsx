import Footer from "./Footer";
import Navbar from "./Navbar";



export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f7f0e6]">
      <Navbar />

      <main className="flex-grow px-4 py-6 sm:px-6">
        {children}
      </main>

      <Footer />
    </div>
  );
}
