import { useNote } from "@/lib/quotes";

// A small handwritten line, like a note in the margin of a book.
export default function Note({ seed = 0, align = "left", style, tilt = true }) {
  const n = useNote(seed);
  return (
    <p className={`note note-${align} ${tilt ? "note-tilt" : ""}`} style={style}>
      {n.text}{n.by ? <span> ~ {n.by}</span> : null}
    </p>
  );
}
