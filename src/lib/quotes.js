import { useEffect, useState } from "react";

// Short, well-known lines about books and reading, spread around the site.
// `parts` splits a quote into phrases for the bookcase wall (one phrase sits on each shelf).
export const QUOTES = [
  { text: "A room without books is like a body without a soul.", by: "Marcus Tullius Cicero", parts: ["A room", "without books", "is like", "a body", "without a", "soul."] },
  { text: "I have always imagined that Paradise will be a kind of library.", by: "Jorge Luis Borges", parts: ["I have always", "imagined that", "Paradise", "will be a kind", "of library."] },
  { text: "A reader lives a thousand lives before he dies.", by: "George R.R. Martin", parts: ["A reader", "lives a", "thousand lives", "before", "he dies."] },
  { text: "So many books, so little time.", by: "Frank Zappa", parts: ["So many", "books,", "so little", "time."] },
  { text: "Reading is dreaming with open eyes.", by: "Anissa Trisdianty", parts: ["Reading", "is dreaming", "with", "open eyes."] },
  { text: "There is no friend as loyal as a book.", by: "Ernest Hemingway", parts: ["There is", "no friend", "as loyal", "as a book."] },
  { text: "Books are a uniquely portable magic.", by: "Stephen King", parts: ["Books are", "a uniquely", "portable", "magic."] },
  { text: "Once you learn to read, you will be forever free.", by: "Frederick Douglass", parts: ["Once you", "learn to read,", "you will be", "forever free."] },
  { text: "Today a reader, tomorrow a leader.", by: "Margaret Fuller", parts: ["Today", "a reader,", "tomorrow", "a leader."] },
  { text: "Think before you speak. Read before you think.", by: "Fran Lebowitz", parts: ["Think before", "you speak.", "Read before", "you think."] },
  { text: "We read to know we are not alone.", by: "William Nicholson", parts: ["We read", "to know", "we are", "not alone."] },
  { text: "A book is a dream that you hold in your hands.", by: "Neil Gaiman", parts: ["A book", "is a dream", "that you hold", "in your hands."] },
];

// the same quote all day, a new one tomorrow (so it doesn't flicker between pages)
export function quoteOfTheDay(offset = 0) {
  const d = new Date();
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return QUOTES[(day + offset) % QUOTES.length];
}

// React helper: a fixed quote on the server render, the day's quote once the page is in the browser

export function useQuote(offset = 0) {
  const [q, setQ] = useState(QUOTES[offset % QUOTES.length]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- picks the day's quote after hydration
  useEffect(() => { setQ(quoteOfTheDay(offset)); }, [offset]);
  return q;
}
