import { useLocation, useNavigate } from "react-router-dom";
import type { ParsedReceipt } from "../types/receipts";

export default function ResultsPage() {
  const nav = useNavigate();
  const loc = useLocation() as { state?: { parsed?: ParsedReceipt } };
  const parsed = loc.state?.parsed;

  if (!parsed) {
    // If page refreshed and state lost – send back to upload
    nav("/", { replace: true });
    return null;
  }

  return (
    <div className="page" dir="rtl">
      <header className="header">
        <div className="header__inner">
          <h1 className="header__title">התוצאות</h1>
          <button className="link" onClick={() => nav("/")}>← חזרה</button>
        </div>
      </header>

      <main className="main">
        <section className="card">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
            <KpiCard label="חנות" value={parsed.store || "—"} />
            <KpiCard label="תאריך" value={parsed.date || "—"} />
            <KpiCard label="סך הכל" value={parsed.total?.toFixed(2) ?? "0.00"} />
          </div>

          <h2 style={{ marginTop: 20, fontSize: 16 }}>שורות קבלה</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>שם מוצר</th><th>כמות</th><th>יחידה</th>
                  <th>מחיר</th><th>הנחה</th><th>קטגוריה</th>
                </tr>
              </thead>
              <tbody>
                {parsed.items.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: "center", color: "#666" }}>אין שורות עדיין</td></tr>
                ) : parsed.items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.raw_name}</td>
                    <td>{it.qty}</td>
                    <td>{it.unit}</td>
                    <td>{it.price.toFixed(2)}</td>
                    <td>{it.discount_amount.toFixed(2)}</td>
                    <td>{it.category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 12, background: "#fafafa" }}>
      <div style={{ fontSize: 12, color: "#666" }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: 18 }}>{value}</div>
    </div>
  );
}
