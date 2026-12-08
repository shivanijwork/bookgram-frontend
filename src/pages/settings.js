import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/context/AuthContext";
import { booksApi, profileApi } from "@/lib/api";
import { REMIND_KEY } from "@/components/common/ReminderBanner";
import { ThemeToggle } from "@/components/common/AppShell";
import Quote from "@/components/common/Quote";
import Note from "@/components/common/Note";

// Goodreads export: pull "Title Author" out of each row of the CSV
function titlesFromGoodreadsCsv(text) {
  const rows = text.split(/\r?\n/).filter(Boolean);
  const parse = (line) => {
    const out = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i += 1) {
      const c = line[i];
      if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i += 1; } else q = !q; } else if (c === "," && !q) { out.push(cur); cur = ""; } else cur += c;
    }
    out.push(cur);
    return out;
  };
  const head = parse(rows[0] || "").map((h) => h.trim().toLowerCase());
  const ti = head.indexOf("title"), ai = head.indexOf("author");
  if (ti < 0) return [];
  return rows.slice(1).map(parse).map((r) => `${r[ti] || ""} ${ai >= 0 ? r[ai] || "" : ""}`.trim()).filter(Boolean);
}

function Settings() {
  const router = useRouter();
  const { user, refreshUser, logout } = useAuth();
  const [form, setForm] = useState({ name: "", username: "", bio: "", readingGoal: 0, isPublic: false });
  const [errors, setErrors] = useState({});
  const [importText, setImportText] = useState("");
  const [importStatus, setImportStatus] = useState("read");
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [toast, toastNode] = useToast();
  const [remind, setRemind] = useState(false);
  useEffect(() => { try { setRemind(localStorage.getItem(REMIND_KEY) === "on"); } catch { /* ignore */ } }, []); // eslint-disable-line react-hooks/set-state-in-effect

  const toggleRemind = async () => {
    const next = !remind;
    if (next && "Notification" in window && Notification.permission === "default") await Notification.requestPermission();
    if (next && "Notification" in window && Notification.permission === "denied") toast("Notifications are blocked for this site in your browser settings");
    localStorage.setItem(REMIND_KEY, next ? "on" : "off");
    setRemind(next);
  };

  useEffect(() => {
    if (user) setForm({ name: user.name, username: user.username || "", bio: user.bio || "", readingGoal: user.readingGoal || 0, isPublic: user.isPublic });
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      await profileApi.update({ ...form, readingGoal: Number(form.readingGoal) || 0, username: form.username || undefined });
      await refreshUser();
      toast("Saved");
    } catch (err) {
      setErrors(Object.fromEntries((err.errors || []).map((i) => [i.field, i.message])));
      toast(err.message);
    }
  };

  const runImport = async () => {
    const titles = importText.split(/\n/).map((t) => t.trim()).filter(Boolean).slice(0, 60);
    if (!titles.length) return toast("Paste some book names first");
    setImporting(true);
    setImportResult(null);
    try {
      const r = await booksApi.import(titles, importStatus);
      setImportResult(r.data);
      setImportText("");
    } catch (err) { toast(err.message); } finally { setImporting(false); }
    return undefined;
  };

  const onCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const titles = titlesFromGoodreadsCsv(await file.text());
    setImportText(titles.slice(0, 60).join("\n"));
    toast(titles.length ? `Found ${titles.length} books${titles.length > 60 ? " (first 60 loaded)" : ""}` : "Couldn't read that file. Is it a Goodreads export?");
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const link = typeof window !== "undefined" && user?.username ? `${window.location.origin}/@${user.username}` : "";

  return (
    <>
      <div className="shelf-head"><div><p className="muted" style={{ marginBottom: 8 }}>{user?.email}</p><h1>Your <em>profile</em></h1></div></div>
      <Quote offset={9} />
      <div className="cards" style={{ marginTop: 0 }}>
        <form className="card" onSubmit={save} style={{ display: "grid", gap: 12 }}>
          <h3>About you</h3>
          <label className="field">Name<input value={form.name} onChange={set("name")} />{errors.name && <small>{errors.name}</small>}</label>
          <label className="field">Username<input value={form.username} onChange={set("username")} placeholder="for your public link" autoCapitalize="none" />{errors.username && <small>{errors.username}</small>}</label>
          <label className="field">Bio<input value={form.bio} onChange={set("bio")} maxLength={160} placeholder="Fiction lover, chai drinker…" /></label>
          <label className="field">Books I want to read this year<input type="number" min="0" max="1000" value={form.readingGoal} onChange={set("readingGoal")} /></label>
          <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, fontWeight: 500 }}>
            <input type="checkbox" checked={form.isPublic} onChange={set("isPublic")} style={{ width: 18, height: 18 }} />
            Make my shelf public (anyone with the link can see it)
          </label>
          {user?.isPublic && link && <p style={{ fontSize: 14 }}>Your link: <Link href={`/@${user.username}`} style={{ textDecoration: "underline" }}>{link}</Link></p>}
          <button className="btn btn-dark" type="submit">Save</button>
        </form>

        <div className="card" style={{ display: "grid", gap: 14, alignContent: "start" }}>
          <h3>Look and reminders</h3>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span>Dark mode</span><ThemeToggle /></div>
          <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, fontWeight: 500 }}>
            <input type="checkbox" checked={remind} onChange={toggleRemind} style={{ width: 18, height: 18 }} />
            Remind me at 9 pm if I haven&apos;t read yet
          </label>
          <p className="muted" style={{ fontSize: 13 }}>The reminder shows while Bookgram is open in your browser.</p>
        </div>

        <div className="card" style={{ display: "grid", gap: 12 }}>
          <h3>Import your books</h3>
          <Note seed={8} />
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>
            Paste book names (one per line), for example from your Kindle library at read.amazon.com, or upload a Goodreads export (My Books → Import and export → Export library).
          </p>
          <label className="field"><span className="sr-only">Book names</span><textarea rows={6} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder={"Atomic Habits\nThe Alchemist\nIt Ends With Us"} /></label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <label className="btn btn-ghost btn-sm">Upload Goodreads CSV<input type="file" accept=".csv,text/csv" onChange={onCsv} hidden /></label>
            <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: 8, whiteSpace: "nowrap" }}>Add as
              <select value={importStatus} onChange={(e) => setImportStatus(e.target.value)}><option value="read">Finished</option><option value="tbr">Want to read</option><option value="reading">Reading</option></select>
            </label>
          </div>
          <button className="btn btn-dark" type="button" disabled={importing} onClick={runImport}>{importing ? "Finding your books… (this takes a moment)" : "Import"}</button>
          {importResult && (
            <div className="stat" style={{ fontSize: 14, lineHeight: 1.5 }}>
              Added {importResult.added.length}{importResult.skipped.length ? ` · ${importResult.skipped.length} were already on your shelf` : ""}
              {importResult.missing.length > 0 && <><br />Couldn&apos;t find: {importResult.missing.join(", ")}</>}
              <br /><Link href="/shelf" style={{ textDecoration: "underline" }}>See your shelf →</Link>
            </div>
          )}
        </div>
      </div>
      <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 24 }} onClick={() => { logout(); router.push("/"); }}>Log out</button>
      {toastNode}
    </>
  );
}

export default function SettingsPage() {
  return <ProtectedRoute><Settings /></ProtectedRoute>;
}
