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

// Little handwritten notes scattered around the site: short, warm lines about books and reading.
export const NOTES = [
  { text: "Just one more chapter.", by: "every reader, ever" },
  { text: "There is no such thing as too many books.", by: "" },
  { text: "Books are a hug in paper form.", by: "" },
  { text: "Reading is a conversation. All books talk.", by: "Mortimer Adler" },
  { text: "A book a day keeps reality away.", by: "" },
  { text: "Words can be wings.", by: "" },
  { text: "Some books leave us free and some books make us free.", by: "Ralph Waldo Emerson" },
  { text: "You can never get a cup of tea large enough or a book long enough to suit me.", by: "C.S. Lewis" },
  { text: "Reading gives us someplace to go when we have to stay where we are.", by: "Mason Cooley" },
  { text: "Books are mirrors: you only see in them what you already have inside you.", by: "Carlos Ruiz Zafón" },
  { text: "The more that you read, the more things you will know.", by: "Dr. Seuss" },
  { text: "Let's be reasonable and add an eighth day to the week devoted exclusively to reading.", by: "Lena Dunham" },
  { text: "Good friends, good books, and a sleepy conscience: this is the ideal life.", by: "Mark Twain" },
  { text: "Books were my pass to personal freedom.", by: "Oprah Winfrey" },
  { text: "Bookmark where you stopped. Come back soon.", by: "" },
  { text: "Every book you finish is a small win.", by: "" },
  { text: "Slow pages count too.", by: "" },
  { text: "Your shelf is a map of who you've been.", by: "" },
  { text: "Read what makes your heart feel full.", by: "" },
  { text: "Ten pages a day is still a whole book by the end of the month.", by: "" },
  { text: "A library is a hospital for the mind.", by: "Anonymous" },
  { text: "Tea, a blanket, a good book. Perfect.", by: "" },
  { text: "Reading is to the mind what exercise is to the body.", by: "Joseph Addison" },
  { text: "In the case of good books, the point is not to see how many you can get through, but how many can get through to you.", by: "Mortimer Adler" },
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

// a handwritten note for a spot on the page; `seed` keeps each spot different
export function useNote(seed = 0) {
  const [n, setN] = useState(NOTES[seed % NOTES.length]);
  useEffect(() => {
    const d = new Date();
    const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    setN(NOTES[(day * 7 + seed) % NOTES.length]); // eslint-disable-line react-hooks/set-state-in-effect
  }, [seed]);
  return n;
}
