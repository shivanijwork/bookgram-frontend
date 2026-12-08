// The signature view: your books as a pile of spines, seen from the side.
// Spines are drawn from the cover's colour, so no spine photos are needed.
// Thickness follows the page count; width varies a little so the pile looks real.

const hash = (s = "") => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function spineSize(book) {
  const pages = book.pageCount || 280;
  const thickness = Math.round(Math.min(78, Math.max(34, 24 + pages / 9)));
  const width = 78 + (hash(book.title) % 18); // 78–95% of the stack width
  return { thickness, width };
}

export default function BookStack({ books, onOpen, compact = false }) {
  const shown = books.slice(0, compact ? 7 : 40);
  return (
    <div className="stack-stage">
      <div className="stack">
        {shown.map((book, i) => {
          const { thickness, width } = spineSize(book);
          const h = compact ? Math.round(thickness * 0.8) : thickness;
          return (
            <button
              key={book._id || book.title}
              type="button"
              className="stack-book"
              onClick={() => onOpen?.(book)}
              style={{
                background: book.spineColor || "#2f3a56",
                color: book.textColor || "#fbf6ec",
                height: h,
                width: `${width}%`,
                fontSize: Math.max(15, Math.min(26, h * 0.42)),
                animationDelay: `${(shown.length - i) * 45}ms`,
              }}
              aria-label={`${book.title} by ${book.author}`}
            >
              <b>{book.title}</b>
              <span>{(book.author || "").split(",")[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
