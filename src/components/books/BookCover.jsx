export default function BookCover({ url, title, className = "" }) {
  return (
    <div
      className={`relative flex aspect-[2/3] items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-[#643843] to-[#2f1a1f] shadow-md ${className}`}
      style={url ? { backgroundImage: `url("${url.replaceAll('"', "%22")}")`, backgroundPosition: "center", backgroundSize: "cover" } : undefined}
      role="img"
      aria-label={url ? `Cover of ${title}` : `No cover available for ${title}`}
    >
      {!url && <span className="max-w-[80%] text-center text-lg font-semibold text-[#f7e8cb]">{title}</span>}
    </div>
  );
}
