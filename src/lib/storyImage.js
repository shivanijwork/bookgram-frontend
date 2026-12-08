import { proxiedCover } from "./api";

// Draws the Year-in-books card as a 1080x1920 image (Instagram story size) and downloads it.
const W = 1080, H = 1920;
const C = { navy: "#1f2a44", butter: "#f3d27a", peach: "#eaa98d", cream: "#fbf6ec", soft: "rgba(251,246,236,.72)" };

const loadImage = (src) => new Promise((resolve) => {
  if (!src) return resolve(null);
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export async function downloadYearCard({ name, year, booksRead, pages, bestStreak, longestBook, books }) {
  await document.fonts?.ready;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d");

  g.fillStyle = C.navy; g.fillRect(0, 0, W, H);
  // ribbon bookmark
  g.fillStyle = C.peach;
  g.beginPath(); g.moveTo(860, 0); g.lineTo(940, 0); g.lineTo(940, 170); g.lineTo(900, 135); g.lineTo(860, 170); g.closePath(); g.fill();

  g.fillStyle = C.soft; g.font = "600 30px Inter, sans-serif";
  g.fillText(`BOOKGRAM  ·  ${year}`.split("").join(String.fromCharCode(8202)), 90, 200);
  g.fillStyle = C.cream; g.font = "500 112px Fraunces, Georgia, serif";
  g.fillText(`${name}'s year`, 90, 350);
  g.fillText("in ", 90, 470);
  g.fillStyle = C.butter; g.font = "italic 500 112px Fraunces, Georgia, serif";
  g.fillText("books", 90 + g.measureText("in ").width + 12, 470);

  const stat = (x, value, label) => {
    g.fillStyle = C.butter; g.font = "500 150px Fraunces, Georgia, serif"; g.fillText(String(value), x, 690);
    g.fillStyle = C.soft; g.font = "500 34px Inter, sans-serif"; g.fillText(label, x, 745);
  };
  stat(90, booksRead, "books");
  stat(420, pages.toLocaleString("en-IN"), "pages");
  stat(840, bestStreak, "day streak");

  if (longestBook) {
    g.fillStyle = C.soft; g.font = "400 34px Inter, sans-serif";
    g.fillText(`Longest read: ${longestBook.title} (${longestBook.pageCount} pages)`.slice(0, 60), 90, 840);
  }

  // cover grid
  const shown = books.slice(-12);
  const cols = 4, cw = 186, ch = 279, gap = 32, x0 = 90, y0 = 890; // 3 rows end above the footer line
  const images = await Promise.all(shown.map((b) => loadImage(proxiedCover(b.coverUrl))));
  shown.forEach((b, i) => {
    const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap);
    g.save();
    g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 24; g.shadowOffsetY = 10;
    roundRect(g, x, y, cw, ch, 8); g.fillStyle = b.spineColor || "#2f3a56"; g.fill();
    g.restore();
    if (images[i]) {
      g.save(); roundRect(g, x, y, cw, ch, 8); g.clip();
      const img = images[i], s = Math.max(cw / img.width, ch / img.height);
      g.drawImage(img, x + (cw - img.width * s) / 2, y + (ch - img.height * s) / 2, img.width * s, img.height * s);
      g.restore();
    } else {
      g.fillStyle = b.textColor || C.cream; g.font = "500 26px Fraunces, Georgia, serif";
      g.fillText(b.title.slice(0, 14), x + 16, y + 50);
    }
  });

  g.fillStyle = C.soft; g.font = "500 32px Inter, sans-serif";
  g.fillText("made on bookgram", 90, H - 70);

  const a = document.createElement("a");
  a.download = `bookgram-${year}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}
