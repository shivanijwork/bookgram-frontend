import { useEffect, useRef, useState } from "react";

const OUTPUT_WIDTH = 300;
const OUTPUT_HEIGHT = 1200;

const loadImage = (src) => new Promise((resolve, reject) => {
  const image = new window.Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

export default function ImageCropper({ src, onCancel, onCrop }) {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [saving, setSaving] = useState(false);
  const dialogRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const closeOnEscape = (event) => { if (event.key === "Escape") onCancel(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onCancel]);

  useEffect(() => {
    let active = true;
    loadImage(src).then((image) => {
      if (!active || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      const scale = Math.max(OUTPUT_WIDTH / image.naturalWidth, OUTPUT_HEIGHT / image.naturalHeight) * zoom;
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      const x = -(width - OUTPUT_WIDTH) * (position.x / 100);
      const y = -(height - OUTPUT_HEIGHT) * (position.y / 100);
      context.fillStyle = "#0d0503";
      context.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
      context.drawImage(image, x, y, width, height);
    });
    return () => { active = false; };
  }, [position, src, zoom]);

  const applyCrop = () => {
    setSaving(true);
    try {
      onCrop(canvasRef.current.toDataURL("image/jpeg", 0.88));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="crop-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section ref={dialogRef} className="crop-dialog" role="dialog" aria-modal="true" aria-labelledby="crop-title" tabIndex={-1}>
        <div className="crop-dialog__heading">
          <div><p className="vintage-kicker">Frame your book</p><h2 id="crop-title">Crop spine photo</h2></div>
          <button type="button" className="crop-dialog__close" onClick={onCancel} aria-label="Close crop dialog">×</button>
        </div>
        <p className="crop-dialog__hint">Adjust the photo so the spine fills the highlighted frame.</p>
        <div className="crop-stage"><canvas ref={canvasRef} width={OUTPUT_WIDTH} height={OUTPUT_HEIGHT} role="img" aria-label="Crop preview" /></div>
        <div className="crop-controls">
          <label><span>Zoom</span><input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label>
          <label><span>Move left / right</span><input type="range" min="0" max="100" value={position.x} onChange={(event) => setPosition((current) => ({ ...current, x: Number(event.target.value) }))} /></label>
          <label><span>Move up / down</span><input type="range" min="0" max="100" value={position.y} onChange={(event) => setPosition((current) => ({ ...current, y: Number(event.target.value) }))} /></label>
        </div>
        <div className="crop-actions">
          <button type="button" className="vintage-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="vintage-primary" onClick={applyCrop} disabled={saving}>{saving ? "Cropping..." : "Use this crop"}</button>
        </div>
      </section>
    </div>
  );
}
