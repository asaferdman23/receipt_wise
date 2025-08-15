import { useState, useRef } from "react";
import "./App.css";
import { Button } from "./components/ui/button";
import { CameraIcon, Loader2 } from "lucide-react";

function Spinner({ label }: { label: string }) {
  return (
    <span className="spinner">
      <Loader2 className="spinner__icon" />
      {label}
    </span>
  );
}

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [info, setInfo] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("יש לבחור קובץ תמונה בלבד");
      return;
    }
    setError(""); setInfo(""); setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(f);
  }
  function onDrop(ev: React.DragEvent<HTMLDivElement>) {
    ev.preventDefault();
    const f = ev.dataTransfer.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("יש לגרור תמונת קבלה");
      return;
    }
    setError(""); setInfo(""); setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(f);
  }
  function onDragOver(ev: React.DragEvent<HTMLDivElement>) { ev.preventDefault(); }

  function clearAll() {
    setFile(null); setPreview(""); setError(""); setInfo("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleScan() {
    if (!file) { setError("בחר/י קודם תמונה של קבלה"); return; }
    setLoading(true); setError(""); setInfo("");
    try {
      const fd = new FormData(); fd.append("file", file);
      const resp = await fetch("/api/receipts", { method: "POST", body: fd });
      if (!resp.ok) throw new Error(`API status ${resp.status}`);
      setInfo("הקובץ נשלח לשרת בהצלחה. נוסיף תוצאות בשלב הבא.");
    } catch (e) {
      console.error(e);
      setError("נראה שה-API לא מחובר עדיין. ברגע שנחבר — הכפתור יעבוד כרגיל.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page" dir="rtl">
      <header className="header">
        <div className="header__inner">
          <h1 className="header__title">ReceiptWise • סריקת קבלה</h1>
          <div className="header__note">שלב 1: UI בלבד</div>
        </div>
      </header>

      <main className="main">
        <section className="card">
          <div className="grid">
            <div
              className="dropzone"
              onDrop={onDrop}
              onDragOver={onDragOver}
              aria-label="אזור גרירה ושחרור"
            >
              <div className="dropzone__icon"><CameraIcon className="icon" /></div>
              <div className="dropzone__text">
                גררו לכאן תמונת קבלה או{" "}
                <button className="link" onClick={() => inputRef.current?.click()}>
                  בחרו קובץ
                </button>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onFileChange}
                className="sr-only"
              />
              <div className="hint">טיפ: צלמו מלמעלה, אור טוב, ומלאו את כל הקבלה בפריים.</div>
            </div>

            <div className="preview">
              {preview ? (
                <img src={preview} alt="תצוגה מקדימה" className="preview__img" />
              ) : (
                <div className="preview__empty">תצוגה מקדימה תופיע כאן לאחר בחירת תמונה</div>
              )}
            </div>
          </div>

          <div className="actions">
            <div className="actions__left">
              <Button variant="outline" onClick={clearAll} disabled={!file && !preview}>
                נקה
              </Button>
            </div>
            <div className="actions__right">
              <Button onClick={() => inputRef.current?.click()}>בחר/י תמונה</Button>
              <Button
                onClick={handleScan}
                disabled={!file || loading}
                className="btn-primary"
              >
                {loading ? <Spinner label="סורק…" /> : "סרוק קבלה"}
              </Button>
            </div>
          </div>

          {error && <div className="alert alert--error">{error}</div>}
          {info && <div className="alert alert--info">{info}</div>}
        </section>

        <footer className="footer">
          פרטיות: התמונה נשמרת רק בצד הלקוח בשלב זה • נוסיף תוצאות ועיבוד בהמשך
        </footer>
      </main>
    </div>
  );
}
