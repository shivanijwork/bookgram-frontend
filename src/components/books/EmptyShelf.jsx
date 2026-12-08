// A little drawing for an empty shelf: outlines of books waiting to be filled in.
export default function EmptyShelf({ text }) {
  return (
    <div className="empty-shelf">
      <svg width="84" height="70" viewBox="0 0 84 70" fill="none" aria-hidden="true">
        <rect x="6" y="14" width="14" height="52" rx="2" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="24" y="6" width="12" height="60" rx="2" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="40" y="20" width="16" height="46" rx="2" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="58" y="10" width="12" height="56" rx="2" transform="rotate(8 64 38)" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <path d="M2 67h80" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span>{text}</span>
    </div>
  );
}
