import { useEffect, useMemo, useRef, useState } from "react";

// A full wall of shelves: your books stand as spines, the empty space is filled with quiet "ghost" spines,
// and a quote runs down the wall, one phrase per shelf, on a dark plate (like a library poster).

const hash = (s = "") => [...String(s)].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381);
const rand = (seed) => { let x = seed || 1; return () => { x = (x * 1103515245 + 12345) >>> 0; return (x >>> 8) / 16777216; }; };

function spineWidth(book) {
  const pages = book.pageCount || 260;
  return Math.round(Math.min(48, Math.max(22, 14 + pages / 18)));
}

export default function Bookcase({ books, quote, onOpen }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(1000);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rows = useMemo(() => {
    const phrases = quote?.parts || [];
    const plateW = (p) => Math.min(width * 0.7, 30 + p.length * (width < 600 ? 11.5 : 17));
    const nRows = Math.max(phrases.length + 1, Math.ceil(books.length / Math.max(1, Math.floor(width / 40))) + 1, 5);
    const queue = [...books];
    const out = [];
    const perRow = Math.ceil(books.length / nRows); // spread your books over every shelf
    for (let r = 0; r < nRows; r += 1) {
      const rnd = rand(hash(`${r}-${width}`));
      let placed = 0;
      const phrase = r >= 1 && r - 1 < phrases.length ? phrases[r - 1] : null;
      const items = [];
      let used = 0;
      const plate = phrase ? { type: "plate", text: phrase, w: plateW(phrase) } : null;
      // put the quote plate left, middle or right, so the wall zig-zags like the poster
      const platePos = phrase ? [0.12, 0.5, 0.78, 0.3, 0.62][r % 5] : -1;
      // leave room for the row's padding, the 2px gaps between spines and the plate's margins
      const room = width - 10 - (plate ? plate.w + 14 : 0);
      while (used < room - 26) {
        if (plate && !items.some((i) => i.type === "plate") && used >= room * platePos) { items.push(plate); continue; }
        const book = queue.length && placed < perRow && rnd() < 0.3 ? queue.shift() : null;
        if (book) placed += 1;
        if (book) {
          const w = spineWidth(book);
          if (used + w > room) break;
          items.push({ type: "book", book, w, h: 78 + Math.round(rnd() * 20), tilt: rnd() > 0.93 });
          used += w + 2;
        } else {
          const w = 10 + Math.round(rnd() * 24);
          if (used + w > room) break;
          items.push({ type: "ghost", w, h: 70 + Math.round(rnd() * 28), band: rnd() > 0.55, dot: rnd() > 0.8, tilt: rnd() > 0.95 });
          used += w + 2;
        }
      }
      // close the leftover gap with one last spine so every shelf looks full
      const rest = Math.floor(room - used - 2);
      if (rest >= 8) items.push({ type: "ghost", w: rest, h: 76 + Math.round(rnd() * 18), band: rest > 18 && rnd() > 0.5, dot: false, tilt: false });
      if (plate && !items.some((i) => i.type === "plate")) items.push(plate);
      // any of this shelf's books that didn't get a random slot go at the end
      while (queue.length && placed < perRow && r === nRows - 1) { const b = queue.shift(); items.push({ type: "book", book: b, w: spineWidth(b), h: 88, tilt: false }); placed += 1; }
      out.push(items);
    }
    return out;
  }, [books, quote, width]);

  return (
    <div className="bookcase" ref={ref}>
      {rows.map((items, r) => (
        <div className="bookcase-row" key={r}>
          {items.map((it, i) => {
            if (it.type === "plate") return <div key={i} className="bookcase-plate" style={{ width: it.w }}><span>{it.text}</span></div>;
            if (it.type === "ghost") {
              return (
                <i key={i} className={`ghost ${it.tilt ? "tilt" : ""}`} style={{ width: it.w, height: `${it.h}%` }}>
                  {it.band && <b style={{ top: `${18 + (i % 4) * 9}%` }} />}
                  {it.dot && <em />}
                </i>
              );
            }
            const { book } = it;
            return (
              <button
                key={book._id || i}
                type="button"
                className={`real-spine ${it.tilt ? "tilt" : ""}`}
                style={{ width: it.w, height: `${it.h}%`, background: book.spineColor, color: book.textColor }}
                onClick={() => onOpen?.(book)}
                title={`${book.title}, ${book.author}`}
                aria-label={book.title}
              >
                <span>{book.title}</span>
              </button>
            );
          })}
        </div>
      ))}
      {quote && <p className="bookcase-credit">{quote.by}</p>}
    </div>
  );
}
