<template>
  <view class="page">
    <!-- Top Bar: Wallet Tabs + Actions -->
    <view class="top-bar">
      <view class="wallet-tabs">
        <view
          class="wallet-tab"
          :class="{ 'wallet-tab--active': wallet === 'main' }"
          @click="switchWallet('main')"
        >
          <text class="wallet-tab-text" :class="{ 'wallet-tab-text--active': wallet === 'main' }">
            Main
          </text>
        </view>
        <view
          class="wallet-tab"
          :class="{ 'wallet-tab--active': wallet === 'reward' }"
          @click="switchWallet('reward')"
        >
          <text class="wallet-tab-text" :class="{ 'wallet-tab-text--active': wallet === 'reward' }">
            Reward
          </text>
        </view>
      </view>

      <view class="action-icons">
        <view class="icon-btn" @click="openExport">
          <text class="icon-glyph">↓</text>
        </view>
        <view
          class="icon-btn"
          :class="{ 'icon-btn--active': hasCustomFilter }"
          @click="openFilter"
        >
          <text class="icon-glyph">⫶</text>
        </view>
      </view>
    </view>

    <!-- Summary Card -->
    <view class="summary-card">
      <view class="summary-col">
        <text class="summary-label">Pay (ETB)</text>
        <text class="summary-value">{{ formatMoney(summary.pay) }}</text>
      </view>
      <view class="summary-divider" />
      <view class="summary-col">
        <text class="summary-label">Income (ETB)</text>
        <text class="summary-value">{{ formatMoney(summary.income) }}</text>
      </view>
      <view class="summary-divider" />
      <view class="summary-col">
        <text class="summary-label">Total (ETB)</text>
        <text class="summary-value">{{ formatMoney(summary.total) }}</text>
      </view>
    </view>

    <!-- Spending Insights Link -->
    <view class="insights-bar" @click="goInsights">
      <view class="insights-left">
        <text class="insights-icon">📊</text>
        <text class="insights-label">Spending Insights & Chart Report</text>
      </view>
      <text class="insights-arrow">View ›</text>
    </view>

    <!-- Search & Active Filter Bar -->
    <view class="search-row">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input
          v-model="searchQuery"
          class="search-input"
          type="text"
          placeholder="Search name, type, or ID"
          placeholder-class="search-placeholder"
        />
        <text v-if="searchQuery" class="search-clear" @click="searchQuery = ''">✕</text>
      </view>
      <view v-if="hasCustomFilter" class="filter-chip" @click="resetFilters">
        <text class="filter-chip-text">{{ activeFilterLabel }} ✕</text>
      </view>
    </view>

    <!-- Error Banner -->
    <view v-if="errorMessage" class="error-banner">
      <view class="error-text-wrap">
        <text class="error-title">Could not load transactions</text>
        <text class="error-desc">{{ errorMessage }}</text>
      </view>
      <view class="retry-btn" @click="loadTransactions(1, false)">
        <text class="retry-btn-text">Retry</text>
      </view>
    </view>

    <!-- Loading Skeleton -->
    <view v-if="isLoading && transactions.length === 0" class="skeleton-card">
      <view v-for="n in 5" :key="n" class="skeleton-row">
        <view class="skeleton-circle" />
        <view class="skeleton-lines">
          <view class="skeleton-line skeleton-line--lg" />
          <view class="skeleton-line skeleton-line--sm" />
        </view>
        <view class="skeleton-line skeleton-line--amt" />
      </view>
    </view>

    <!-- Transaction List Grouped by Month -->
    <view v-else-if="groupedTransactions.length > 0" class="groups-wrap">
      <view v-for="group in groupedTransactions" :key="group.monthKey" class="month-card">
        <view class="month-header">
          <text class="month-title">{{ group.monthLabel }}</text>
          <text class="month-count">{{ group.items.length }} items</text>
        </view>

        <view
          v-for="(item, idx) in group.items"
          :key="item.id"
          class="tx-row"
          :class="{ 'tx-row--border': idx < group.items.length - 1 }"
          @click="goDetail(item.id)"
        >
          <view
            class="tx-icon"
            :style="{ backgroundColor: getCategoryStyle(item.category).bg }"
          >
            <text
              class="tx-icon-text"
              :style="{ color: getCategoryStyle(item.category).color }"
            >
              {{ getCategoryStyle(item.category).icon }}
            </text>
          </view>

          <view class="tx-info">
            <text class="tx-title">{{ item.title }}</text>
            <text class="tx-meta">
              {{ item.counterparty }} · {{ formatShortDateTime(item.dateTime) }}
            </text>
          </view>

          <view class="tx-amount-col">
            <text
              class="tx-amount"
              :class="item.amount > 0 ? 'tx-amount--income' : 'tx-amount--pay'"
            >
              {{ formatMoney(item.amount, true) }}
            </text>
            <text class="tx-currency">ETB</text>
          </view>
        </view>
      </view>

      <!-- Pagination Footer -->
      <view class="list-footer">
        <text class="footer-count">
          Showing {{ transactions.length }} of {{ totalItems }}
        </text>
        <text v-if="isLoadingMore" class="footer-text">Loading more...</text>
        <view v-else-if="hasMore" class="load-more-btn" @click="loadMore">
          <text class="load-more-text">
            Load more ({{ Math.max(0, totalItems - transactions.length) }} remaining)
          </text>
        </view>
        <text v-else class="footer-text">All transactions loaded</text>
      </view>
    </view>

    <!-- Empty State -->
    <view v-else-if="!isLoading" class="empty-card">
      <text class="empty-icon">📄</text>
      <text class="empty-title">No transactions found</text>
      <text class="empty-desc">Try adjusting your date range, category, or search term.</text>
      <view v-if="hasCustomFilter || searchQuery" class="empty-btn" @click="resetAll">
        <text class="empty-btn-text">Reset Filters</text>
      </view>
    </view>

    <!-- Filter Bottom Sheet -->
    <view v-if="showFilterSheet" class="sheet-mask" @click="showFilterSheet = false">
      <view class="sheet-panel" @click.stop>
        <view class="sheet-handle" />
        <text class="sheet-title">Filter</text>

        <view class="sheet-section">
          <text class="section-label">Transaction Date</text>
          <view class="preset-grid">
            <view
              v-for="preset in DATE_PRESETS"
              :key="preset.days"
              class="pill-btn"
              :class="{ 'pill-btn--active': draftPresetDays === preset.days }"
              @click="selectPreset(preset.days)"
            >
              <text
                class="pill-text"
                :class="{ 'pill-text--active': draftPresetDays === preset.days }"
              >
                {{ preset.label }}
              </text>
            </view>
          </view>

          <view class="date-range-row">
            <view class="date-box" @click="openDatePicker('start')">
              <text class="date-text">{{ formatDateDisplay(draftStartDate) }}</text>
              <text class="date-arrow">▾</text>
            </view>
            <text class="date-dash">-</text>
            <view class="date-box" @click="openDatePicker('end')">
              <text class="date-text">{{ formatDateDisplay(draftEndDate) }}</text>
              <text class="date-arrow">▾</text>
            </view>
          </view>
        </view>

        <view class="sheet-section">
          <text class="section-label">Transaction Type</text>
          <view class="type-grid">
            <view
              v-for="cat in TRANSACTION_CATEGORIES"
              :key="cat"
              class="type-pill"
              :class="{ 'type-pill--active': draftCategory === cat }"
              @click="draftCategory = cat"
            >
              <text
                class="type-pill-text"
                :class="{ 'type-pill-text--active': draftCategory === cat }"
              >
                {{ cat }}
              </text>
            </view>
          </view>
        </view>

        <view class="sheet-actions">
          <view class="btn-outline" @click="showFilterSheet = false">
            <text class="btn-outline-text">Cancel</text>
          </view>
          <view class="btn-primary" @click="applyFilter">
            <text class="btn-primary-text">Confirm</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Choose Time Bottom Sheet (Day / Month / Year) -->
    <view v-if="showDatePicker" class="sheet-mask sheet-mask--top" @click="showDatePicker = false">
      <view class="sheet-panel" @click.stop>
        <text class="sheet-title">Choose Time</text>

        <view class="picker-headers">
          <text class="picker-header-text">Day</text>
          <text class="picker-header-text">Month</text>
          <text class="picker-header-text">Year</text>
        </view>

        <picker-view
          class="date-wheel"
          indicator-style="height: 80rpx;"
          :value="pickerValue"
          @change="onWheelChange"
        >
          <picker-view-column>
            <view v-for="(d, i) in pickerDays" :key="d" class="wheel-item">
              <text
                class="wheel-text"
                :class="{ 'wheel-text--active': i === pickerValue[0] }"
              >
                {{ d }}
              </text>
            </view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="(m, i) in pickerMonths" :key="m" class="wheel-item">
              <text
                class="wheel-text"
                :class="{ 'wheel-text--active': i === pickerValue[1] }"
              >
                {{ m }}
              </text>
            </view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="(y, i) in pickerYears" :key="y" class="wheel-item">
              <text
                class="wheel-text"
                :class="{ 'wheel-text--active': i === pickerValue[2] }"
              >
                {{ y }}
              </text>
            </view>
          </picker-view-column>
        </picker-view>

        <view class="sheet-actions">
          <view class="btn-outline" @click="showDatePicker = false">
            <text class="btn-outline-text">Cancel</text>
          </view>
          <view class="btn-primary" @click="confirmDatePicker">
            <text class="btn-primary-text">OK</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Export Bottom Sheet -->
    <view v-if="showExportSheet" class="sheet-mask" @click="showExportSheet = false">
      <view class="sheet-panel" @click.stop>
        <view class="sheet-handle" />
        <text class="sheet-title">Select</text>

        <view class="export-list">
          <view class="export-option" @click="exportMode = 'image'">
            <view class="export-left">
              <view class="export-badge export-badge--blue">
                <text class="export-badge-text">IMG</text>
              </view>
              <text class="export-label">Export Image to phone</text>
            </view>
            <view class="radio" :class="{ 'radio--checked': exportMode === 'image' }">
              <text v-if="exportMode === 'image'" class="radio-tick">✓</text>
            </view>
          </view>

          <view class="export-option" @click="exportMode = 'pdf'">
            <view class="export-left">
              <view class="export-badge export-badge--red">
                <text class="export-badge-text">PDF</text>
              </view>
              <text class="export-label">Export PDF to Email</text>
            </view>
            <view class="radio" :class="{ 'radio--checked': exportMode === 'pdf' }">
              <text v-if="exportMode === 'pdf'" class="radio-tick">✓</text>
            </view>
          </view>
        </view>

        <view class="sheet-actions">
          <view class="btn-outline" @click="showExportSheet = false">
            <text class="btn-outline-text">Cancel</text>
          </view>
          <view class="btn-primary" @click="confirmExport">
            <text class="btn-primary-text">Confirm</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { onLoad, onPullDownRefresh, onReachBottom } from "@dcloudio/uni-app";
import {
  CATEGORY_STYLE,
  DATE_PRESETS,
  MAX_RANGE_DAYS,
  TRANSACTION_CATEGORIES,
  diffDaysInclusive,
  fetchTransactions,
  formatDateDisplay,
  formatMoney,
  formatShortDateTime,
  getPresetRange,
  groupByMonth,
  type TransactionCategory,
  type TransactionItem,
  type TransactionSummary,
  type WalletType,
} from "../../data/transactions";

const defaultRange = getPresetRange(30);

const wallet = ref<WalletType>("main");
const startDate = ref(defaultRange.start);
const endDate = ref(defaultRange.end);
const presetDays = ref<number | null>(30);
const category = ref<TransactionCategory>("All");
const searchQuery = ref("");

// API & pagination state
const PAGE_SIZE = 8;
const transactions = ref<TransactionItem[]>([]);
const summary = ref<TransactionSummary>({ pay: 0, income: 0, total: 0 });
const page = ref(1);
const totalItems = ref(0);
const hasMore = ref(false);
const isLoading = ref(false);
const isLoadingMore = ref(false);
const errorMessage = ref("");

// Filter sheet draft state
const showFilterSheet = ref(false);
const draftStartDate = ref(defaultRange.start);
const draftEndDate = ref(defaultRange.end);
const draftPresetDays = ref<number | null>(30);
const draftCategory = ref<TransactionCategory>("All");

// Export sheet state
const showExportSheet = ref(false);
const exportMode = ref<"image" | "pdf">("image");

// Choose Time wheel picker state
const showDatePicker = ref(false);
const pickingTarget = ref<"start" | "end">("start");
const pickerYears = ["2022", "2023", "2024", "2025", "2026"];
const pickerMonths = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const pickerValue = ref<[number, number, number]>([0, 0, 4]);

const pickerDays = computed(() => {
  const year = Number(pickerYears[pickerValue.value[2]] || "2026");
  const month = Number(pickerMonths[pickerValue.value[1]] || "1");
  const daysInMonth = new Date(year, month, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, "0"));
});

const groupedTransactions = computed(() => groupByMonth(transactions.value));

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
    const nextItems = append ? [...transactions.value, ...res.items] : res.items;
    transactions.value = nextItems;
    summary.value = res.summary || { pay: 0, income: 0, total: 0 };
    const pag = res.pagination;
    page.value = pag?.page ?? targetPage;
    totalItems.value = pag?.totalItems ?? nextItems.length;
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

onLoad(() => {
  loadTransactions(1, false);
});

onPullDownRefresh(async () => {
  await loadTransactions(1, false);
  uni.stopPullDownRefresh();
});

onReachBottom(() => {
  loadMore();
});

let searchTimer: ReturnType<typeof setTimeout> | null = null;
watch(searchQuery, () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadTransactions(1, false);
  }, 250);
});

const hasCustomFilter = computed(
  () => category.value !== "All" || presetDays.value !== 30
);

const activeFilterLabel = computed(() => {
  const parts: string[] = [];
  if (presetDays.value && presetDays.value !== 30) {
    parts.push(`Last ${presetDays.value}d`);
  } else if (!presetDays.value) {
    parts.push(`${formatDateDisplay(startDate.value)} - ${formatDateDisplay(endDate.value)}`);
  }
  if (category.value !== "All") {
    parts.push(category.value);
  }
  return parts.join(" · ") || "Filtered";
});

function getCategoryStyle(cat: Exclude<TransactionCategory, "All">) {
  return CATEGORY_STYLE[cat] || CATEGORY_STYLE.Other;
}

function switchWallet(target: WalletType) {
  if (wallet.value === target) return;
  wallet.value = target;
  loadTransactions(1, false);
}

function openFilter() {
  draftStartDate.value = startDate.value;
  draftEndDate.value = endDate.value;
  draftPresetDays.value = presetDays.value;
  draftCategory.value = category.value;
  showFilterSheet.value = true;
}

function selectPreset(days: number) {
  const range = getPresetRange(days);
  draftPresetDays.value = days;
  draftStartDate.value = range.start;
  draftEndDate.value = range.end;
}

function openDatePicker(target: "start" | "end") {
  pickingTarget.value = target;
  const current = target === "start" ? draftStartDate.value : draftEndDate.value;
  const [yStr, mStr, dStr] = current.split("-");
  const yIdx = Math.max(0, pickerYears.indexOf(yStr));
  const mIdx = Math.max(0, pickerMonths.indexOf(mStr));
  const maxDays = new Date(Number(pickerYears[yIdx]), Number(pickerMonths[mIdx]), 0).getDate();
  const dIdx = Math.min(Math.max(0, Number(dStr) - 1), maxDays - 1);
  pickerValue.value = [dIdx, mIdx, yIdx];
  showDatePicker.value = true;
}

function onWheelChange(e: { detail: { value: number[] } }) {
  const [rawD, mIdx, yIdx] = e.detail.value;
  const year = Number(pickerYears[yIdx] || "2026");
  const month = Number(pickerMonths[mIdx] || "1");
  const maxDays = new Date(year, month, 0).getDate();
  const clampedD = Math.min(rawD, maxDays - 1);
  pickerValue.value = [clampedD, mIdx, yIdx];
}

function confirmDatePicker() {
  const [dIdx, mIdx, yIdx] = pickerValue.value;
  const y = pickerYears[yIdx] || "2026";
  const m = pickerMonths[mIdx] || "01";
  const d = pickerDays.value[dIdx] || "01";
  const iso = `${y}-${m}-${d}`;
  if (pickingTarget.value === "start") {
    draftStartDate.value = iso;
  } else {
    draftEndDate.value = iso;
  }
  draftPresetDays.value = null;
  showDatePicker.value = false;
}

function applyFilter() {
  if (draftEndDate.value < draftStartDate.value) {
    uni.showModal({
      content: "End date cannot be earlier than start date.",
      showCancel: false,
      confirmText: "OK",
      confirmColor: "#76B82A",
    });
    return;
  }
  const days = diffDaysInclusive(draftStartDate.value, draftEndDate.value);
  if (days > MAX_RANGE_DAYS) {
    uni.showModal({
      content: "The selected time range cannot exceed 180 days.",
      showCancel: false,
      confirmText: "OK",
      confirmColor: "#76B82A",
    });
    return;
  }
  startDate.value = draftStartDate.value;
  endDate.value = draftEndDate.value;
  presetDays.value = draftPresetDays.value;
  category.value = draftCategory.value;
  showFilterSheet.value = false;
  loadTransactions(1, false);
}

function resetFilters() {
  const range = getPresetRange(30);
  startDate.value = range.start;
  endDate.value = range.end;
  presetDays.value = 30;
  category.value = "All";
  loadTransactions(1, false);
}

function resetAll() {
  const range = getPresetRange(30);
  startDate.value = range.start;
  endDate.value = range.end;
  presetDays.value = 30;
  category.value = "All";
  searchQuery.value = "";
  loadTransactions(1, false);
}

function openExport() {
  showExportSheet.value = true;
}

function confirmExport() {
  showExportSheet.value = false;
  if (exportMode.value === "image") {
    uni.showToast({
      title: "Statement image saved",
      icon: "success",
    });
    return;
  }
  uni.navigateTo({
    url: `/pages/export-email/index?wallet=${wallet.value}&startDate=${startDate.value}&endDate=${endDate.value}&category=${encodeURIComponent(category.value)}`,
  });
}

function goDetail(id: string) {
  uni.navigateTo({
    url: `/pages/detail/index?id=${encodeURIComponent(id)}`,
  });
}

function goInsights() {
  uni.navigateTo({
    url: `/pages/insights/index?wallet=${wallet.value}&startDate=${startDate.value}&endDate=${endDate.value}&category=${encodeURIComponent(category.value)}&query=${encodeURIComponent(searchQuery.value)}`,
  });
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 20rpx 24rpx 48rpx;
  background-color: #f5f7f5;
}

/* Top Bar */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.wallet-tabs {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.wallet-tab {
  padding: 12rpx 36rpx;
  border-radius: 999rpx;
  background-color: #ffffff;
  border: 2rpx solid #e7ece7;
}

.wallet-tab--active {
  background-color: #76b82a;
  border-color: #76b82a;
}

.wallet-tab-text {
  font-size: 28rpx;
  font-weight: 500;
  color: #4b5563;
}

.wallet-tab-text--active {
  color: #ffffff;
  font-weight: 600;
}

.action-icons {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.icon-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background-color: #ffffff;
  border: 2rpx solid #e7ece7;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn--active {
  border-color: #76b82a;
  background-color: #eef7e3;
}

.icon-glyph {
  font-size: 30rpx;
  color: #1f2937;
  font-weight: 600;
}

/* Summary Card */
.summary-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #7ec22f 0%, #64a320 100%);
  box-shadow: 0 8rpx 20rpx rgba(100, 163, 32, 0.18);
  margin-bottom: 22rpx;
}

.summary-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0 8rpx;
}

.summary-divider {
  width: 2rpx;
  height: 56rpx;
  background-color: rgba(255, 255, 255, 0.25);
}

.summary-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.88);
  margin-bottom: 8rpx;
}

.summary-value {
  font-size: 32rpx;
  font-weight: 700;
  color: #ffffff;
}

/* Insights Bar */
.insights-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 24rpx;
  border-radius: 16rpx;
  background-color: #ffffff;
  border: 2rpx solid #e7ece7;
  margin-bottom: 20rpx;
}

.insights-left {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.insights-icon {
  font-size: 28rpx;
}

.insights-label {
  font-size: 26rpx;
  font-weight: 600;
  color: #1f2937;
}

.insights-arrow {
  font-size: 24rpx;
  font-weight: 600;
  color: #589d1e;
}

/* Search & Filter Chip */
.search-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 22rpx;
}

.search-box {
  flex: 1;
  height: 74rpx;
  padding: 0 22rpx;
  border-radius: 16rpx;
  background-color: #ffffff;
  border: 2rpx solid #e7ece7;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.search-icon {
  font-size: 26rpx;
  color: #9ca3af;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #111827;
}

.search-placeholder {
  color: #9ca3af;
}

.search-clear {
  font-size: 26rpx;
  color: #9ca3af;
  padding: 8rpx;
}

.filter-chip {
  padding: 16rpx 20rpx;
  border-radius: 16rpx;
  background-color: #eef7e3;
  border: 2rpx solid #76b82a;
}

.filter-chip-text {
  font-size: 24rpx;
  color: #558b1a;
  font-weight: 600;
}

/* Error & Skeleton & Footer */
.error-banner {
  background-color: #fef2f2;
  border: 2rpx solid #fecaca;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.error-text-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.error-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #991b1b;
}

.error-desc {
  font-size: 22rpx;
  color: #b91c1c;
}

.retry-btn {
  padding: 12rpx 24rpx;
  border-radius: 12rpx;
  background-color: #dc2626;
}

.retry-btn-text {
  font-size: 24rpx;
  color: #ffffff;
  font-weight: 600;
}

.skeleton-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 16rpx 28rpx;
}

.skeleton-row {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-bottom: 2rpx solid #f3f5f3;
}

.skeleton-circle {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background-color: #edf1ed;
  margin-right: 22rpx;
}

.skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.skeleton-line {
  height: 24rpx;
  border-radius: 8rpx;
  background-color: #edf1ed;
}

.skeleton-line--lg {
  width: 55%;
}

.skeleton-line--sm {
  width: 75%;
  height: 18rpx;
}

.skeleton-line--amt {
  width: 110rpx;
  height: 28rpx;
}

.list-footer {
  padding: 24rpx 0 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.footer-count {
  font-size: 22rpx;
  color: #6b7280;
}

.footer-text {
  font-size: 24rpx;
  color: #9ca3af;
}

.load-more-btn {
  padding: 14rpx 36rpx;
  border-radius: 999rpx;
  background-color: #ffffff;
  border: 2rpx solid #e7ece7;
}

.load-more-text {
  font-size: 26rpx;
  color: #589d1e;
  font-weight: 600;
}

/* Month Groups */
.groups-wrap {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.month-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
}

.month-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 28rpx;
  background-color: #fafcfa;
  border-bottom: 2rpx solid #f1f4f1;
}

.month-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
}

.month-count {
  font-size: 24rpx;
  color: #6b7280;
}

.tx-row {
  display: flex;
  align-items: center;
  padding: 24rpx 28rpx;
  background-color: #ffffff;
}

.tx-row--border {
  border-bottom: 2rpx solid #f3f5f3;
}

.tx-icon {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 22rpx;
  flex-shrink: 0;
}

.tx-icon-text {
  font-size: 34rpx;
  font-weight: 700;
}

.tx-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-right: 16rpx;
}

.tx-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #111827;
}

.tx-meta {
  font-size: 24rpx;
  color: #6b7280;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tx-amount-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  gap: 6rpx;
}

.tx-amount {
  font-size: 30rpx;
  font-weight: 700;
}

.tx-amount--pay {
  color: #111827;
}

.tx-amount--income {
  color: #589d1e;
}

.tx-currency {
  font-size: 22rpx;
  color: #6b7280;
}

/* Empty State */
.empty-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 80rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.empty-icon {
  font-size: 64rpx;
  margin-bottom: 16rpx;
}

.empty-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #111827;
  margin-bottom: 8rpx;
}

.empty-desc {
  font-size: 26rpx;
  color: #6b7280;
  margin-bottom: 28rpx;
}

.empty-btn {
  padding: 16rpx 40rpx;
  border-radius: 14rpx;
  background-color: #76b82a;
}

.empty-btn-text {
  font-size: 28rpx;
  color: #ffffff;
  font-weight: 600;
}

/* Bottom Sheets */
.sheet-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.45);
  z-index: 999;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.sheet-panel {
  background-color: #ffffff;
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
  padding: 20rpx 32rpx 44rpx;
}

.sheet-handle {
  width: 72rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background-color: #d1d5db;
  margin: 0 auto 24rpx;
}

.sheet-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 32rpx;
}

.sheet-section {
  margin-bottom: 32rpx;
}

.section-label {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 18rpx;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.pill-btn {
  padding: 20rpx 16rpx;
  border-radius: 12rpx;
  background-color: #f3f4f6;
  border: 2rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pill-btn--active {
  background-color: #eef7e3;
  border-color: #76b82a;
}

.pill-text {
  font-size: 26rpx;
  color: #1f2937;
}

.pill-text--active {
  color: #589d1e;
  font-weight: 600;
}

.date-range-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.date-box {
  width: 300rpx;
  padding: 18rpx 20rpx;
  border-radius: 12rpx;
  background-color: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.date-text {
  font-size: 26rpx;
  color: #111827;
}

.date-arrow {
  font-size: 22rpx;
  color: #4b5563;
}

.date-dash {
  font-size: 28rpx;
  color: #6b7280;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
}

.type-pill {
  min-height: 82rpx;
  padding: 12rpx 10rpx;
  border-radius: 12rpx;
  background-color: #f3f4f6;
  border: 2rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.type-pill--active {
  background-color: #eef7e3;
  border-color: #76b82a;
}

.type-pill-text {
  font-size: 24rpx;
  color: #1f2937;
  line-height: 1.3;
}

.type-pill-text--active {
  color: #589d1e;
  font-weight: 600;
}

.sheet-mask--top {
  z-index: 1100;
}

.picker-headers {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 12rpx 0;
}

.picker-header-text {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  color: #1f2937;
  font-weight: 500;
}

.date-wheel {
  width: 100%;
  height: 400rpx;
  margin-bottom: 28rpx;
}

.wheel-item {
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wheel-text {
  font-size: 30rpx;
  color: #9ca3af;
}

.wheel-text--active {
  font-size: 32rpx;
  font-weight: 700;
  color: #76b82a;
}

/* Export Sheet */
.export-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 36rpx;
}

.export-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 16rpx;
  border-radius: 14rpx;
  background-color: #f9fafb;
}

.export-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.export-badge {
  width: 60rpx;
  height: 60rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.export-badge--blue {
  background-color: #e0f2fe;
}

.export-badge--red {
  background-color: #fee2e2;
}

.export-badge-text {
  font-size: 20rpx;
  font-weight: 700;
  color: #1f2937;
}

.export-label {
  font-size: 28rpx;
  color: #111827;
  font-weight: 500;
}

.radio {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 2rpx solid #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio--checked {
  background-color: #76b82a;
  border-color: #76b82a;
}

.radio-tick {
  font-size: 24rpx;
  color: #ffffff;
  font-weight: 700;
}

/* Sheet Action Buttons */
.sheet-actions {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.btn-outline {
  flex: 1;
  height: 84rpx;
  border-radius: 14rpx;
  border: 2rpx solid #76b82a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-outline-text {
  font-size: 30rpx;
  color: #76b82a;
  font-weight: 600;
}

.btn-primary {
  flex: 1;
  height: 84rpx;
  border-radius: 14rpx;
  background-color: #76b82a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary-text {
  font-size: 30rpx;
  color: #ffffff;
  font-weight: 600;
}
</style>
