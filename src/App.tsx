import { useState, useRef } from 'react'
import './App.css'
import { Button } from './components/ui/button' 
import { CameraIcon } from 'lucide-react' 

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
    setError("");
    setInfo("");
    setFile(f);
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
    setError("");
    setInfo("");
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(f);
  }
  function onDragOver(ev: React.DragEvent<HTMLDivElement>) {
    ev.preventDefault();
  }

  function clearAll() {
    setFile(null);
    setPreview("");
    setError("");
    setInfo("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleScan() {
    if (!file) {
      setError("בחר/י קודם תמונה של קבלה");
      return;
    }
    setLoading(true);
    setError("");
    setInfo("");

    try {
      // אם יש לך בק-אנד מוכן, זה יעבוד מיד:
      const fd = new FormData();
      fd.append("file", file);
      const resp = await fetch("/api/receipts", { method: "POST", body: fd });
      if (!resp.ok) throw new Error(`API status ${resp.status}`);

      // בשלב הבא ננווט למסך "תוצאות" או נשמור את ה-json ב-state.
      setInfo("הקובץ נשלח לשרת בהצלחה. נוסיף תוצאות בשלב הבא.");
    } catch (e) {
      console.error(e);
      setError("נראה שה-API לא מחובר עדיין. ברגע שנחבר — הכפתור יעבוד כרגיל.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {/* <Logo /> */}
            <h1 className="text-xl font-bold tracking-tight">ReceiptWise • סריקת קבלה</h1>
          </div>
          <div className="text-xs text-neutral-500">שלב 1: UI בלבד</div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-4xl px-4 py-8">
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div
            className="group grid gap-4 md:grid-cols-2"
          >
            {/* Dropzone / Picker */}
            <div
              onDrop={onDrop}
              onDragOver={onDragOver}
              className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 p-6 text-center transition hover:border-neutral-300"
            >
              <div className="rounded-full border p-3">
                <CameraIcon className="h-6 w-6" />
              </div>
              <div className="text-sm text-neutral-700">
                גררו לכאן תמונת קבלה או
                <button
                  onClick={() => inputRef.current?.click()}
                  className="mx-1 underline underline-offset-4 hover:opacity-80"
                >
                  בחרו קובץ
                </button>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onFileChange}
                className="hidden"
              />
              <div className="text-xs text-neutral-500">טיפ: צלמו מלמעלה, אור טוב, ומלאו את כל הקבלה בפריים.</div>
            </div>

            {/* Preview */}
            <div className="min-h-[220px] overflow-hidden rounded-2xl border bg-neutral-50">
              {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="תצוגה מקדימה" className="h-full w-full object-contain" />
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-sm text-neutral-500">
                  תצוגה מקדימה תופיע כאן לאחר בחירת תמונה
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Button variant="secondary" onClick={clearAll} disabled={!file && !preview}>
                נקה
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => inputRef.current?.click()}>בחר/י תמונה</Button>
              <Button onClick={handleScan} disabled={!file || loading} variant="primary">
                {loading ? <Spinner label="סורק…" /> : "סרוק קבלה"}
              </Button>
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {info && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              {info}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-10 text-center text-xs text-neutral-500">
          פרטיות: התמונה נשמרת רק בצד הלקוח בשלב זה • נוסיף תוצאות ועיבוד בהמשך
        </footer>
      </main>
    </div>
  );
}