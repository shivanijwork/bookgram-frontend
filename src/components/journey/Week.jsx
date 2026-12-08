const NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// The last 7 days as bubbles: filled when you read that day.
export default function Week({ week }) {
  return (
    <div className="week">
      {week.map((d, i) => {
        const date = new Date(`${d.day}T00:00:00`);
        return (
          <div key={d.day}>
            {NAMES[date.getDay()]}
            <i className={`${d.done ? "done" : ""} ${i === week.length - 1 ? "today" : ""}`}>{date.getDate()}</i>
          </div>
        );
      })}
    </div>
  );
}
