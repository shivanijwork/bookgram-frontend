import { useRef, useState } from "react";
import Image from "next/image";
import { FiImage, FiUpload } from "react-icons/fi";
import ImageCropper from "./ImageCropper";

const emptyBook = { title: "", author: "", genre: "", tags: "", status: "tbr", coverUrl: "", spineImage: "", rating: "", notes: "" };

const toFormValues = (book) => book ? {
  title: book.title || "", author: book.author || "", genre: book.genre || "",
  tags: (book.tags || []).join(", "), status: book.status || "tbr",
  coverUrl: book.coverUrl || "", spineImage: book.spineImage || "", rating: book.rating || "", notes: book.notes || "",
} : emptyBook;

export default function BookForm({ book, onSubmit, submitLabel = "Save book" }) {
  const [fields, setFields] = useState(() => toFormValues(book));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cropSource, setCropSource] = useState("");
  const fileRef = useRef(null);

  const validate = () => {
    const next = {};
    if (!fields.title.trim()) next.title = "Title is required";
    if (!fields.author.trim()) next.author = "Author is required";
    if (!fields.genre.trim()) next.genre = "Genre is required";
    if (!fields.spineImage) next.spineImage = "Please upload a photo of the book's spine";
    if (fields.coverUrl) {
      try {
        const url = new URL(fields.coverUrl);
        if (!["http:", "https:"].includes(url.protocol)) next.coverUrl = "Use an HTTP or HTTPS URL";
      } catch { next.coverUrl = "Enter a valid URL"; }
    }
    if (fields.rating && (!Number.isInteger(Number(fields.rating)) || Number(fields.rating) < 1 || Number(fields.rating) > 5)) next.rating = "Choose a rating from 1 to 5";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const selectSpine = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrors((current) => ({ ...current, spineImage: "Choose a JPG, PNG, or WebP image" }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((current) => ({ ...current, spineImage: "The spine image must be smaller than 2 MB" }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCropSource(String(reader.result));
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const useCrop = (spineImage) => {
    setFields((current) => ({ ...current, spineImage }));
    setErrors((current) => ({ ...current, spineImage: "" }));
    setCropSource("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: fields.title, author: fields.author, genre: fields.genre,
        tags: fields.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        status: fields.status, coverUrl: fields.coverUrl, spineImage: fields.spineImage,
        rating: fields.rating ? Number(fields.rating) : null, notes: fields.notes,
      });
    } catch (error) {
      setErrors(Object.fromEntries((error.errors || []).map((item) => [item.field, item.message])));
      setFormError(error.message);
    } finally { setSubmitting(false); }
  };

  const input = (name, label, options = {}) => (
    <label className={options.full ? "vintage-field vintage-field--full" : "vintage-field"} htmlFor={name}>
      <span>{label}</span>
      <input id={name} name={name} type={options.type || "text"} value={fields[name]} maxLength={options.maxLength} onChange={(event) => setFields((current) => ({ ...current, [name]: event.target.value }))} aria-invalid={Boolean(errors[name])} />
      {errors[name] && <small>{errors[name]}</small>}
    </label>
  );

  return (
    <form onSubmit={handleSubmit} className="book-form" noValidate>
      <div className="spine-upload-panel">
        <p className="vintage-kicker">A proper spine for your nerd shelf</p>
        <button type="button" className="spine-upload" onClick={() => fileRef.current?.click()}>
          {fields.spineImage ? <Image src={fields.spineImage} alt="Uploaded book spine preview" width={400} height={900} unoptimized /> : <span><FiImage /><strong>Book spine photo</strong><em>Photograph the narrow side of your book</em></span>}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={selectSpine} hidden />
        <button type="button" className="vintage-secondary" onClick={() => fileRef.current?.click()}><FiUpload /> {fields.spineImage ? "Choose another photo" : "Upload spine photo"}</button>
        <p className="spine-help">Required · JPG, PNG or WebP · Up to 2 MB</p>
        {errors.spineImage && <small className="vintage-error">{errors.spineImage}</small>}
      </div>

      {cropSource && <ImageCropper src={cropSource} onCancel={() => setCropSource("")} onCrop={useCrop} />}

      <div className="vintage-form-card">
        {input("title", "Title", { maxLength: 200 })}
        {input("author", "Author", { maxLength: 160 })}
        {input("genre", "Primary genre", { maxLength: 80 })}
        {input("tags", "Tags, separated by commas")}
        <label className="vintage-field" htmlFor="status"><span>Reading status</span><select id="status" value={fields.status} onChange={(event) => setFields((current) => ({ ...current, status: event.target.value }))}><option value="tbr">To Be Read</option><option value="reading">Currently Reading</option><option value="read">Read</option></select></label>
        <label className="vintage-field" htmlFor="rating"><span>Rating (optional)</span><select id="rating" value={fields.rating} onChange={(event) => setFields((current) => ({ ...current, rating: event.target.value }))}><option value="">Not rated</option>{[1,2,3,4,5].map((rating) => <option key={rating} value={rating}>{rating} star{rating > 1 ? "s" : ""}</option>)}</select>{errors.rating && <small>{errors.rating}</small>}</label>
        {input("coverUrl", "Front cover URL (optional, for details page)", { full: true, type: "url", maxLength: 2048 })}
        <label className="vintage-field vintage-field--full" htmlFor="notes"><span>Nerd notes, theories, and favorite bits</span><textarea id="notes" value={fields.notes} maxLength={5000} rows={6} onChange={(event) => setFields((current) => ({ ...current, notes: event.target.value }))} /><em>{fields.notes.length}/5000</em></label>
        {formError && <div className="vintage-form-error" role="alert">{formError}</div>}
        <div className="vintage-submit-wrap"><button type="submit" disabled={submitting} className="vintage-primary">{submitting ? "Placing on shelf..." : submitLabel}</button></div>
      </div>
    </form>
  );
}
