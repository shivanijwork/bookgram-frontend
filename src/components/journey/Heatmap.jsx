import { localDay } from "@/lib/api";

// A year of reading, one square per day (darker = more pages).
export default function Heatmap({ days }) {
  const byDay = new Map(days.map((d) => [d.day, d.pages]));
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 364 - start.getDay()); // begin on a Sunday so weeks line up
  const cells = [];
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const key = localDay(d);
    const p = byDay.get(key);
    const level = p === undefined ? "" : p >= 60 ? "l4" : p >= 30 ? "l3" : p >= 10 ? "l2" : "l1";
    cells.push(<i key={key} className={level} title={p !== undefined ? `${key}: ${p} pages` : key} />);
  }
  return <div className="heatmap" aria-label="Reading days in the last year">{cells}</div>;
}
