const express = require("express");
const { TRANSACTIONS } = require("./data");

const app = express();
const PORT = Number(process.env.PORT) || 3100;

app.use(express.json());

// Allow H5 / simulator requests from any origin
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, count: TRANSACTIONS.length });
});

app.get("/api/transactions", (req, res) => {
  const {
    wallet = "main",
    startDate = "",
    endDate = "",
    category = "All",
    query = "",
  } = req.query;

  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 8));
  const q = String(query).trim().toLowerCase();

  const filtered = TRANSACTIONS.filter((item) => {
    if (item.wallet !== wallet) return false;
    const itemDate = item.dateTime.slice(0, 10);
    if (startDate && itemDate < String(startDate)) return false;
    if (endDate && itemDate > String(endDate)) return false;
    if (category && category !== "All" && item.category !== category) return false;
    if (q) {
      const hay = `${item.title} ${item.counterparty} ${item.category} ${item.id}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => (a.dateTime < b.dateTime ? 1 : -1));

  let pay = 0;
  let income = 0;
  for (const item of filtered) {
    if (item.amount < 0) pay += item.amount;
    else income += item.amount;
  }

  const startIdx = (page - 1) * pageSize;
  const items = filtered.slice(startIdx, startIdx + pageSize);
  const hasMore = startIdx + items.length < filtered.length;

  res.json({
    items,
    summary: {
      pay,
      income,
      total: income + pay,
    },
    pagination: {
      page,
      pageSize,
      totalItems: filtered.length,
      hasMore,
    },
  });
});

app.get("/api/transactions/:id", (req, res) => {
  const item = TRANSACTIONS.find((t) => t.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Transaction not found" });
  }
  res.json({ item });
});

app.post("/api/transactions/export-email", (req, res) => {
  const { email } = req.body || {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return res.status(400).json({ error: "Invalid email address" });
  }
  res.json({
    ok: true,
    message: `PDF statement queued for ${String(email).trim()}`,
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Transaction History API running at http://localhost:${PORT}`);
});
