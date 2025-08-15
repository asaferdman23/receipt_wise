export type LineItem = {
    id: string;
    raw_name: string;
    qty: number;
    unit: string;
    price: number;            // line price after discounts
    discount_amount: number;  // discount on this line (if detected)
    category: string;
    _conf?: number;           // confidence 0..1
  };
  
  export type Parsed = {
    store: string;
    date: string;             // ISO YYYY-MM-DD
    total: number;
    total_discount: number;
    items: LineItem[];
    _conf?: number;
  };
  
  const STORE_HINTS = [
    /שופרסל/i, /רמי\s?לוי/i, /מגה/i, /ויקטורי/i, /טיב\s?טעם/i, /מחסני\s?השוק/i,
    /סופר[\s-]?פארם/i, /AMPM/i, /Osher Ad|אושר\s?עד/i
  ];
  
  const DATE_PATTERNS = [
    /\b(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\b/,
    /\b(\d{1,2})[-./](\d{1,2})[-./](20\d{2})\b/,
  ];
  
  const TOTAL_HINTS = [
    /סה\"כ|סכום|Total|TOTAL|סוף חשבון/i
  ];
  
  const DISCOUNT_HINTS = [
    /הנחה|מבצע|Discount/i
  ];
  
  // price at end: supports 12, 12.90, 12,90, 12₪
  const PRICE_AT_END = /(-?\d{1,4}(?:[.,]\d{1,2})?)\s*(?:₪)?\s*$/;
  
  // multiplicative like: 2*9.90 or 2 x 9.90 -> we convert to line price
  const MULTIPLY = /(\d+)\s*[*xX]\s*(\d{1,4}(?:[.,]\d{1,2})?)/;
  
  // normalize decimal
  function toNumber(s: string): number {
    return Number(s.replace(',', '.'));
  }
  
  function isoDateFromPieces(y: string, m: string, d: string) {
    const mm = m.padStart(2, '0');
    const dd = d.padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  }
  
  export function parseReceiptText(text: string): Parsed {
    const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  
    // store
    let store = 'לא זוהה';
    for (const l of lines.slice(0, 6)) {
      if (STORE_HINTS.some(r => r.test(l))) { store = l; break; }
    }
    if (store === 'לא זוהה') {
      store = lines[0] || store;
    }
  
    // date
    let dateIso = new Date().toISOString().slice(0,10);
    for (const l of lines.slice(0, 20)) {
      for (const rx of DATE_PATTERNS) {
        const m = l.match(rx);
        if (m) {
          if (rx === DATE_PATTERNS[0])      dateIso = isoDateFromPieces(m[1], m[2], m[3]);
          else /* dd-mm-YYYY */             dateIso = isoDateFromPieces(m[3], m[2], m[1]);
          break;
        }
      }
    }
  
    // items
    const items: LineItem[] = [];
    let runningDiscount = 0;
  
    for (const raw of lines) {
      // skip obvious headers/footers
      if (TOTAL_HINTS.some(r => r.test(raw))) continue;
      if (/מע\"מ|מספר חשבונית|קופה|קופאי|שעה|טלפון|תודה/i.test(raw)) continue;
  
      // detect price at end
      const pm = raw.match(PRICE_AT_END);
      if (!pm) continue;
  
      let namePart = raw.slice(0, pm.index).trim();
      let price = toNumber(pm[1]);
  
      // multiplicative pattern 2*9.90 → price = 2 * 9.90
      const mult = raw.match(MULTIPLY);
      let qty = 1;
      if (mult) {
        qty = Number(mult[1]);
        const unit = toNumber(mult[2]);
        price = +(qty * unit).toFixed(2);
        namePart = namePart.replace(MULTIPLY, '').trim();
      }
  
      // detect discount line like: "הנחה -2.50"
      if (DISCOUNT_HINTS.some(r => r.test(raw)) || /-\d/.test(pm[0])) {
        const disc = Math.abs(price);
        runningDiscount += disc;
        // do not push an item for a pure discount line
        continue;
      }
  
      if (!namePart) namePart = 'מוצר';
  
      items.push({
        id: String(items.length + 1),
        raw_name: namePart,
        qty,
        unit: 'יח',
        price,
        discount_amount: 0,
        category: '',
        _conf: 0.7
      });
    }
  
    // detect total
    let total = 0;
    for (const l of lines.slice(-12)) {
      if (TOTAL_HINTS.some(r => r.test(l))) {
        const pm = l.match(PRICE_AT_END);
        if (pm) { total = toNumber(pm[1]); break; }
      }
    }
    if (!total) {
      // fallback: sum items (not perfect but better than 0)
      total = +items.reduce((s, it) => s + it.price, 0).toFixed(2);
    }
  
    const parsed: Parsed = {
      store,
      date: dateIso,
      total,
      total_discount: +runningDiscount.toFixed(2),
      items
    };
  
    // simple confidence
    const confParts = [
      store !== 'לא זוהה' ? 0.3 : 0,
      items.length > 0 ? 0.4 : 0,
      total > 0 ? 0.3 : 0
    ];
    parsed._conf = confParts.reduce((a,b)=>a+b, 0);
  
    return parsed;
  }
