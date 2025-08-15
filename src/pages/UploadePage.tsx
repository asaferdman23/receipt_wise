import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { CameraIcon, Loader2 } from "lucide-react";
import { uploadReceipt } from "../services/receiptApi";
import type { ParsedReceipt } from "../types/receipts";
import "../styles/upload.css";

function Spinner({ label }: { label: string }) {
  return (
    <span className="spinner">
      <Loader2 className="spinner__icon" />
      {label}
    </span>
  );
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [info, setInfo] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nav = useNavigate();

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) { setError("יש לבחור קובץ תמונה בלבד"); return; }
    setError(""); setInfo(""); setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(f);
  }
  function onDrop(ev: React.DragEvent<HTMLDivElement>) {
    ev.preventDefault();
    const f = ev.dataTransfer.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) { setError("יש לגרור תמונת קבלה"); return; }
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
    console.log("handleScan");
    if (!file) {
      console.log("no file");
       setError("בחר/י קודם תמונה של קבלה"); return; 
      }
    setLoading(true); setError(""); setInfo("");
    try {
      console.log("Uploading receipt...");
      const parsed: ParsedReceipt = await uploadReceipt(file);
      console.log("Parsed response:", parsed);
      console.log("Items:", parsed.items);
      console.log("Items length:", parsed.items.length);
      
      // Safely check if items exist before accessing them
      if (parsed.items.length > 0) {
        console.log("First item:", parsed.items[0]);
        console.log("Raw name:", parsed.items[0].raw_name);
        console.log("Quantity:", parsed.items[0].qty);
        console.log("Unit:", parsed.items[0].unit);
        console.log("Price:", parsed.items[0].price);
        console.log("Discount:", parsed.items[0].discount_amount);
        console.log("Category:", parsed.items[0].category);
      } else {
        console.log("No items found in response");
      }
      
      // Navigate to results with the parsed payload
      console.log("Navigating to results...");
      nav("/results", { state: { parsed } });
    } catch (e) {
      console.error("Upload error:", e);
      setError("נראה שה-API לא מחובר עדיין או החזיר שגיאה.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page" dir="rtl">
      {/* header … the same as you have */}
      <main className="main">
        <section className="card">
          <div className="grid">
            <div className="dropzone" onDrop={onDrop} onDragOver={onDragOver}>
              <div className="dropzone__icon"><CameraIcon className="icon" /></div>
              <div className="dropzone__text">
                גררו לכאן תמונת קבלה או{" "}
                <button className="link" onClick={() => inputRef.current?.click()}>בחרו קובץ</button>
              </div>
              <input ref={inputRef} type="file" accept="image/*" capture="environment" onChange={onFileChange} className="sr-only" />
              <div className="hint">טיפ: צלמו מלמעלה…</div>
            </div>

            <div className="preview">
              {preview ? <img src={preview} alt="תצוגה מקדימה" className="preview__img" /> :
                <div className="preview__empty">תצוגה מקדימה תופיע כאן לאחר בחירת תמונה</div>}
            </div>
          </div>

          <div className="actions">
            <div className="actions__left">
              <Button variant="outline" onClick={clearAll} disabled={!file && !preview}>נקה</Button>
            </div>
            <div className="actions__right">
              <Button onClick={() => inputRef.current?.click()}>בחר/י תמונה</Button>
              <Button onClick={handleScan} disabled={!file || loading} className="btn-primary">
                {loading ? <Spinner label="סורק…" /> : "סרוק קבלה"}
              </Button>
            </div>
          </div>

          {error && <div className="alert alert--error">{error}</div>}
          {info  && <div className="alert alert--info">{info}</div>}
        </section>
      </main>
    </div>
  );
}
