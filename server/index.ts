// server/index.ts
import express from "express";
import multer from "multer";
import cors from "cors";

const app = express();
app.use(cors());
const upload = multer({ storage: multer.memoryStorage() });

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/receipts", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "no file" });

  // TODO: בהמשך נחבר ל-Google Vision/Veryfi
  return res.json({
    store: "לא זוהה",
    date: new Date().toISOString().slice(0, 10),
    total: 0,
    total_discount: 0,
    items: [],
  });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
