/**
 * Shared domain types, formatting/grouping helpers, and API client functions
 * (with local mock fallback) used across pages and components.
 */
export type WalletType = "main" | "reward";

export type TransactionCategory =
  | "All"
  | "Send Money"
  | "Pay Bill"
  | "Cash In"
  | "Airtime/Buy Package"
  | "Pay for Merchant"
  | "Fuel Payment"
  | "Other";

export type TransactionStatus = "Completed" | "Pending" | "Failed";

export interface TransactionItem {
  id: string;
  wallet: WalletType;
  title: string;
  category: Exclude<TransactionCategory, "All">;
  counterparty: string;
  /** Signed amount in ETB: negative for pay/expense, positive for income */
  amount: number;
  serviceCharge: number;
  /** ISO date-time string: YYYY-MM-DD HH:mm:ss */
  dateTime: string;
  status: TransactionStatus;
  note?: string;
}

export interface TransactionGroup {
  monthKey: string;
  monthLabel: string;
  items: TransactionItem[];
}

export interface TransactionSummary {
  pay: number;
  income: number;
  total: number;
}

export interface TransactionsResponse {
  items: TransactionItem[];
  summary: TransactionSummary;
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    hasMore: boolean;
  };
}

export interface CategoryInsight {
  category: Exclude<TransactionCategory, "All">;
  amount: number;
  count: number;
  percentage: number;
}

export interface MonthlyInsight {
  monthKey: string;
  monthLabel: string;
  pay: number;
  income: number;
}

export interface InsightsResponse {
  summary: TransactionSummary & { transactionCount: number };
  categories: CategoryInsight[];
  monthly: MonthlyInsight[];
}

export const API_BASE_URL = "http://localhost:3100";

export const TRANSACTION_CATEGORIES: TransactionCategory[] = [
  "All",
  "Send Money",
  "Pay Bill",
  "Cash In",
  "Airtime/Buy Package",
  "Pay for Merchant",
  "Fuel Payment",
  "Other",
];

export const DATE_PRESETS = [
  { label: "Last 30 Days", days: 30 },
  { label: "Last 60 Days", days: 60 },
  { label: "Last 90 Days", days: 90 },
  { label: "Last 180 Days", days: 180 },
] as const;

export const MAX_RANGE_DAYS = 180;

export const CATEGORY_STYLE: Record<
  Exclude<TransactionCategory, "All">,
  { icon: string; bg: string; color: string }
> = {
  "Send Money": { icon: "↗", bg: "#EAF6DF", color: "#589D1E" },
  "Pay Bill": { icon: "🧾", bg: "#E8F3FF", color: "#2563EB" },
  "Cash In": { icon: "↙", bg: "#E6F9EE", color: "#15803D" },
  "Airtime/Buy Package": { icon: "📱", bg: "#FFF3E0", color: "#D97706" },
  "Pay for Merchant": { icon: "🏪", bg: "#EAF6DF", color: "#65A824" },
  "Fuel Payment": { icon: "⛽", bg: "#FDECEC", color: "#DC2626" },
  Other: { icon: "◈", bg: "#F1F5F9", color: "#475569" },
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

  export function formatDateDisplay(isoDate?: string): string {
    if (!isoDate) return "";
    const [y, m, d] = isoDate.split("-");
    if (!y || !m || !d) return isoDate;
    return `${d}/${m}/${y}`;
  }

  export function formatShortDateTime(dateTime: string): string {
    const [datePart, timePart] = dateTime.split(" ");
    if (!datePart) return dateTime;
    const [y, m, d] = datePart.split("-");
    const hhmm = timePart ? timePart.slice(0, 5) : "";
    return `${d}-${m}-${y}${hhmm ? " " + hhmm : ""}`;
  }

  export function getPresetRange(days: number, anchor = new Date(2026, 10, 28)): {
    start: string;
    end: string;
  } {
    const end = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
    const start = new Date(end);
    start.setDate(start.getDate() - days);
    return {
      start: formatDateISO(start),
      end: formatDateISO(end),
    };
  }

  export function diffDaysInclusive(startISO: string, endISO: string): number {
    const s = new Date(startISO + "T00:00:00");
    const e = new Date(endISO + "T00:00:00");
    return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  }

  export function formatMoney(value: number, showPlus = false): string {
    const abs = Math.abs(value).toFixed(2);
    if (value < 0) return `-${abs}`;
    if (value > 0 && showPlus) return `+${abs}`;
    return abs;
  }

  export function groupByMonth(items: TransactionItem[]): TransactionGroup[] {
    const map = new Map<string, TransactionGroup>();
    const sorted = [...items].sort((a, b) => (a.dateTime < b.dateTime ? 1 : -1));
    for (const item of sorted) {
      const monthKey = item.dateTime.slice(0, 7);
      const [year, monthStr] = monthKey.split("-");
      const monthIdx = Number(monthStr) - 1;
      const monthName = MONTH_NAMES[monthIdx] || monthStr;
      const currentYear = "2026";
      const monthLabel = year === currentYear ? monthName : `${monthName} ${year}`;
      let group = map.get(monthKey);
      if (!group) {
        group = { monthKey, monthLabel, items: [] };
        map.set(monthKey, group);
      }
      group.items.push(item);
    }
    return Array.from(map.values());
  }

  function extractResponseData<T>(res: any): T {
    const statusCode = res?.statusCode;
    if (statusCode !== undefined && (statusCode < 200 || statusCode >= 300)) {
      throw new Error(`Request failed (${statusCode})`);
    }
    const raw = res?.data !== undefined ? res.data : res;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw) as T;
      } catch {
        return raw as unknown as T;
      }
    }
    return raw as T;
  }

  export function fetchTransactions(params: {
    wallet: WalletType;
    startDate: string;
    endDate: string;
    category: TransactionCategory;
    query: string;
    page: number;
    pageSize?: number;
  }): Promise<TransactionsResponse> {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${API_BASE_URL}/api/transactions`,
        method: "GET",
        data: {
          wallet: params.wallet,
          startDate: params.startDate,
          endDate: params.endDate,
          category: params.category,
          query: params.query.trim(),
          page: params.page,
          pageSize: params.pageSize || 8,
        },
        success: (res) => {
          try {
            const body = extractResponseData<TransactionsResponse>(res);
            if (body && Array.isArray(body.items)) {
              resolve(body);
            } else {
              reject(new Error("Invalid response from transaction server"));
            }
          } catch (err) {
            reject(err instanceof Error ? err : new Error(String(err)));
          }
        },
        fail: (err) => {
          reject(new Error(err?.errMsg || "Unable to reach transaction server"));
        },
      });
    });
  }

  export function fetchTransactionById(id: string): Promise<TransactionItem> {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${API_BASE_URL}/api/transactions/${encodeURIComponent(id)}`,
        method: "GET",
        success: (res) => {
          try {
            const body = extractResponseData<{ item?: TransactionItem; error?: string }>(res);
            if (body?.item) {
              resolve(body.item);
            } else {
              reject(new Error(body?.error || "Transaction item not found"));
            }
          } catch (err) {
            reject(err instanceof Error ? err : new Error(String(err)));
          }
        },
        fail: (err) => {
          reject(new Error(err?.errMsg || "Unable to reach transaction server"));
        },
      });
    });
  }

  export function requestEmailExport(payload: {
    email: string;
    wallet: WalletType;
    startDate: string;
    endDate: string;
    category: TransactionCategory;
  }): Promise<{ ok: boolean; message: string }> {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${API_BASE_URL}/api/transactions/export-email`,
        method: "POST",
        data: payload,
        success: (res) => {
          try {
            const body = extractResponseData<{ ok?: boolean; message?: string; error?: string }>(res);
            if (body?.ok) {
              resolve({ ok: true, message: body.message || "PDF sent" });
            } else {
              reject(new Error(body?.error || "Failed to export PDF"));
            }
          } catch (err) {
            reject(err instanceof Error ? err : new Error(String(err)));
          }
        },
        fail: (err) => {
          reject(new Error(err?.errMsg || "Unable to reach transaction server"));
        },
      });
    });
  }

  const MONTH_SHORT = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  export function buildInsightsFromTransactions(items: TransactionItem[]): InsightsResponse {
    let totalPay = 0;
    let totalIncome = 0;
    const categoryMap = new Map<
      Exclude<TransactionCategory, "All">,
      { category: Exclude<TransactionCategory, "All">; amount: number; count: number }
    >();
    const monthMap = new Map<string, MonthlyInsight>();

    for (const item of items) {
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

    const categories: CategoryInsight[] = Array.from(categoryMap.values())
      .sort((a, b) => b.amount - a.amount)
      .map((entry) => ({
        ...entry,
        amount: Number(entry.amount.toFixed(2)),
        percentage: totalPay > 0 ? Number(((entry.amount / totalPay) * 100).toFixed(1)) : 0,
      }));

    const monthly: MonthlyInsight[] = Array.from(monthMap.values())
      .sort((a, b) => (a.monthKey > b.monthKey ? 1 : -1))
      .map((m) => ({
        ...m,
        pay: Number(m.pay.toFixed(2)),
        income: Number(m.income.toFixed(2)),
      }));

    return {
      summary: {
        pay: Number((-totalPay).toFixed(2)),
        income: Number(totalIncome.toFixed(2)),
        total: Number((totalIncome - totalPay).toFixed(2)),
        transactionCount: items.length,
      },
      categories,
      monthly,
    };
  }

  export function fetchTransactionInsights(params: {
    wallet: WalletType;
    startDate: string;
    endDate: string;
    category: TransactionCategory;
    query: string;
  }): Promise<InsightsResponse> {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${API_BASE_URL}/api/transactions/insights`,
        method: "GET",
        data: {
          wallet: params.wallet,
          startDate: params.startDate,
          endDate: params.endDate,
          category: params.category,
          query: params.query.trim(),
        },
        success: (res) => {
          try {
            const body = extractResponseData<InsightsResponse>(res);
            if (body && Array.isArray(body.categories)) {
              resolve(body);
              return;
            }
          } catch {
            // Fall through to /api/transactions fallback
          }
          fetchTransactions({ ...params, page: 1, pageSize: 50 })
            .then((txRes) => resolve(buildInsightsFromTransactions(txRes.items)))
            .catch(reject);
        },
        fail: (err) => {
          fetchTransactions({ ...params, page: 1, pageSize: 50 })
            .then((txRes) => resolve(buildInsightsFromTransactions(txRes.items)))
            .catch(() => {
              reject(new Error(err?.errMsg || "Unable to reach transaction server"));
            });
        },
      });
    });
  }
