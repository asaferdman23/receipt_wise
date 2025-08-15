// server/index.ts
import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { ocrReceiptToText } from "./services/visionService.js"; // note: .js because "type":"module"

const app = express();

// Configure CORS to allow requests from Vite dev server
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
  credentials: true,
}));

// Increase file limit a bit if you like
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

import { parseReceiptText } from "./utils/parseReceipt.js";

app.post("/api/receipts", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "no file" });
    const { text } = await ocrReceiptToText(req.file.buffer);

    if (!text) {
      return res.status(400).json({ error: "no text" });
    }
    const parsed = parseReceiptText(text);
    return res.json({ ...parsed, raw_text: text });
  } catch (e) {
    console.error("OCR error:", e);
    res.status(500).json({ error: "ocr_failed", message: (e as Error).message });
  }
});

// server/index.ts
const port = Number(process.env.PORT) || 3000;
const host = '127.0.0.1';                // <-- add this line
app.listen(port, host, () =>
  console.log(`API on http://${host}:${port}`)
);
