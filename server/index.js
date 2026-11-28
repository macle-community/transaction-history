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

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function filterAndSortTransactions({ wallet = "main", startDate = "", endDate = "", category = "All", query = "" }) {
  const q = String(query).trim().toLowerCase();
  return TRANSACTIONS.filter((item) => {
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
}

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

  const filtered = filterAndSortTransactions({ wallet, startDate, endDate, category, query });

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

app.get("/api/transactions/insights", (req, res) => {
  const {
    wallet = "main",
    startDate = "",
    endDate = "",
    category = "All",
    query = "",
  } = req.query;

  const filtered = filterAndSortTransactions({ wallet, startDate, endDate, category, query });

  let totalPay = 0;
  let totalIncome = 0;
  const categoryMap = new Map();
  const monthMap = new Map();

  for (const item of filtered) {
    const monthKey = item.dateTime.slice(0, 7);
    const [year, monthStr] = monthKey.split("-");
    const monthLabel = `${MONTH_SHORT[Number(monthStr) - 1] || monthStr} ${year.slice(2)}`;

    let mEntry = monthMap.get(monthKey);
    if (!mEntry) {
      mEntry = { monthKey, monthLabel, pay: 0, income: 0 };
      monthMap.set(monthKey, mEntry);
    }

    if (item.amount < 0) {
      const absAmt = Math.abs(item.amount);
      totalPay += absAmt;
      mEntry.pay += absAmt;

      const existing = categoryMap.get(item.category) || {
        category: item.category,
        amount: 0,
        count: 0,
      };
      existing.amount += absAmt;
      existing.count += 1;
      categoryMap.set(item.category, existing);
    } else {
      totalIncome += item.amount;
      mEntry.income += item.amount;
    }
  }

  const categories = Array.from(categoryMap.values())
    .sort((a, b) => b.amount - a.amount)
    .map((entry) => ({
      ...entry,
      amount: Number(entry.amount.toFixed(2)),
      percentage: totalPay > 0 ? Number(((entry.amount / totalPay) * 100).toFixed(1)) : 0,
    }));

  const monthly = Array.from(monthMap.values())
    .sort((a, b) => (a.monthKey > b.monthKey ? 1 : -1))
    .map((m) => ({
      ...m,
      pay: Number(m.pay.toFixed(2)),
      income: Number(m.income.toFixed(2)),
    }));

  res.json({
    summary: {
      pay: Number((-totalPay).toFixed(2)),
      income: Number(totalIncome.toFixed(2)),
      total: Number((totalIncome - totalPay).toFixed(2)),
      transactionCount: filtered.length,
    },
    categories,
    monthly,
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
