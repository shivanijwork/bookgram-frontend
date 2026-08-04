export default function Footer() {
  return (
    <footer className="bg-dark text-white mt-10">
      <div className="text-center py-4">

        <p className="text-sm font-poppins">
          &copy; {new Date().getFullYear()} Bookgram
        </p>

        <p className="text-xs text-amber-200 font-poppins">
          Built with Next.js & Tailwind
        </p>

      </div>
    </footer>
  );
}
