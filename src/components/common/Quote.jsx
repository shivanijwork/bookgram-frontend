import { useQuote } from "@/lib/quotes";

// A line about reading, in italic serif with the author underneath. `offset` picks a different quote per spot.
export default function Quote({ offset = 0, className = "shelf-quote", style }) {
  const q = useQuote(offset);
  return (
    <blockquote className={className} style={style}>
      &ldquo;{q.text}&rdquo;
      <small>{q.by}</small>
    </blockquote>
  );
}
