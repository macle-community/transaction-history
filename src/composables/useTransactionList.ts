// Vue "composable" (reusable stateful logic): any component can call useTransactionList()
// to get reactive state (ref) and actions without duplicating API/pagination code.
import { ref, watch } from "vue";
import { onPullDownRefresh, onReachBottom } from "@dcloudio/uni-app";
import {
  fetchTransactions,
  getPresetRange,
  type TransactionCategory,
  type TransactionItem,
  type TransactionSummary,
  type WalletType,
} from "@/data/transactions";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 250;

/**
 * Data layer for the transaction history page:
 * filters, pagination, pull-to-refresh, reach-bottom and debounced search.
 */
export function useTransactionList() {
  const defaultRange = getPresetRange(30);

  // Reactive filter state (changing any .value triggers Vue updates / watchers)
  const wallet = ref<WalletType>("main");
  const startDate = ref(defaultRange.start);
  const endDate = ref(defaultRange.end);
  const presetDays = ref<number | null>(30);
  const category = ref<TransactionCategory>("All");
  const searchQuery = ref("");

  // Reactive list & loading/error state bound to the page template
  const transactions = ref<TransactionItem[]>([]);
  const summary = ref<TransactionSummary>({ pay: 0, income: 0, total: 0 });
  const page = ref(1);
  const totalItems = ref(0);
  const hasMore = ref(false);
  const isLoading = ref(false);
  const isLoadingMore = ref(false);
  const errorMessage = ref("");

  // Fetches one page of transactions; append=true keeps existing items for "Load more"
  async function loadTransactions(targetPage = 1, append = false) {
    if (append) {
      if (isLoadingMore.value || !hasMore.value) return;
      isLoadingMore.value = true;
    } else {
      isLoading.value = true;
    }
    errorMessage.value = "";

    try {
      const res = await fetchTransactions({
        wallet: wallet.value,
        startDate: startDate.value,
        endDate: endDate.value,
        category: category.value,
        query: searchQuery.value,
        page: targetPage,
        pageSize: PAGE_SIZE,
      });
      transactions.value = append ? [...transactions.value, ...res.items] : res.items;
      summary.value = res.summary || { pay: 0, income: 0, total: 0 };
      const pag = res.pagination;
      page.value = pag?.page ?? targetPage;
      totalItems.value = pag?.totalItems ?? transactions.value.length;
      hasMore.value = pag?.hasMore ?? false;
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : "Failed to load transactions";
    } finally {
      isLoading.value = false;
      isLoadingMore.value = false;
    }
  }

  function loadMore() {
    if (hasMore.value && !isLoadingMore.value) {
      loadTransactions(page.value + 1, true);
    }
  }

  function switchWallet(target: WalletType) {
    if (wallet.value === target) return;
    wallet.value = target;
    loadTransactions(1, false);
  }

  function resetFilters(clearSearch = false) {
    const range = getPresetRange(30);
    startDate.value = range.start;
    endDate.value = range.end;
    presetDays.value = 30;
    category.value = "All";
    if (clearSearch) searchQuery.value = "";
    loadTransactions(1, false);
  }

  // Debounced search reload
  let searchTimer: ReturnType<typeof setTimeout> | null = null;
  watch(searchQuery, () => {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      loadTransactions(1, false);
    }, SEARCH_DEBOUNCE_MS);
  });

  onPullDownRefresh(async () => {
    await loadTransactions(1, false);
    uni.stopPullDownRefresh();
  });

  onReachBottom(() => {
    loadMore();
  });

  return {
    // filter state
    wallet,
    startDate,
    endDate,
    presetDays,
    category,
    searchQuery,
    // result state
    transactions,
    summary,
    totalItems,
    hasMore,
    isLoading,
    isLoadingMore,
    errorMessage,
    // actions
    loadTransactions,
    loadMore,
    switchWallet,
    resetFilters,
  };
}
