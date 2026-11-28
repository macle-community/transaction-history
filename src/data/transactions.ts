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

export function formatDateDisplay(isoDate: string): string {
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
        if (res.statusCode >= 200 && res.statusCode < 300 && res.data) {
          resolve(res.data as TransactionsResponse);
        } else {
          reject(new Error(`Request failed (${res.statusCode})`));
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
        const body = res.data as { item?: TransactionItem; error?: string } | undefined;
        if (res.statusCode === 200 && body?.item) {
          resolve(body.item);
        } else {
          reject(new Error(body?.error || `Request failed (${res.statusCode})`));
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
        const body = res.data as { ok?: boolean; message?: string; error?: string } | undefined;
        if (res.statusCode >= 200 && res.statusCode < 300 && body?.ok) {
          resolve({ ok: true, message: body.message || "PDF sent" });
        } else {
          reject(new Error(body?.error || `Request failed (${res.statusCode})`));
        }
      },
      fail: (err) => {
        reject(new Error(err?.errMsg || "Unable to reach transaction server"));
      },
    });
  });
}
