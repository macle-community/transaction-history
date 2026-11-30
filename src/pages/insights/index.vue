<!--
  Spending Insights & Chart Report Page:
  Displays category breakdown, top recipients, and a monthly Pay vs Income bar chart.
-->
<template>
  <view class="page">
    <!-- Top Bar: Wallet Tabs + Filter Action -->
    <view class="top-bar">
      <view class="top-tabs">
        <wallet-tabs :model-value="wallet" @update:model-value="switchWallet" />
      </view>
      <view class="action-icons">
        <view
          class="icon-btn"
          :class="{ 'icon-btn--active': hasCustomFilter }"
          @click="showFilterSheet = true"
        >
          <text class="icon-glyph">⫶</text>
        </view>
      </view>
    </view>

    <!-- Search & Active Filter Bar -->
    <search-bar
      :model-value="query"
      :filter-label="hasCustomFilter ? activeFilterLabel : null"
      @update:model-value="query = $event"
      @clear-filter="resetFilters"
    />

    <!-- Loading -->
    <view v-if="isLoading" class="state-card">
      <text class="state-text">Calculating spending insights...</text>
    </view>

    <!-- Error -->
    <view v-else-if="errorMessage" class="state-card">
      <text class="error-title">Could not load insights</text>
      <text class="error-desc">{{ errorMessage }}</text>
      <view class="retry-btn" @click="loadInsights">
        <text class="retry-btn-text">Retry</text>
      </view>
    </view>

    <view v-else-if="insights" class="content-wrap">
      <!-- Summary Overview Card -->
      <view class="summary-card">
        <view class="summary-top">
          <text class="summary-heading">Period Overview</text>
          <text class="summary-count">{{ insights.summary.transactionCount }} transactions</text>
        </view>
        <view class="summary-grid">
          <view class="summary-col">
            <text class="summary-label">Total Spent</text>
            <text class="summary-val summary-val--pay">{{ formatMoney(insights.summary.pay) }} ETB</text>
          </view>
          <view class="summary-col">
            <text class="summary-label">Total Income</text>
            <text class="summary-val summary-val--income">{{ formatMoney(insights.summary.income) }} ETB</text>
          </view>
          <view class="summary-col">
            <text class="summary-label">Net</text>
            <text class="summary-val">{{ formatMoney(insights.summary.total, true) }} ETB</text>
          </view>
        </view>
      </view>

      <!-- Category Breakdown & Stacked Bar Chart -->
      <view class="section-card">
        <view class="section-header">
          <text class="section-title">Spending by Category</text>
          <text class="section-sub">{{ formatMoney(Math.abs(insights.summary.pay)) }} ETB</text>
        </view>

        <view v-if="insights.categories.length > 0">
          <!-- Stacked Segment Bar -->
          <view class="stacked-bar">
            <view
              v-for="cat in insights.categories"
              :key="cat.category"
              class="stacked-seg"
              :style="{
                width: Math.max(cat.percentage, 3) + '%',
                backgroundColor: getCategoryColor(cat.category),
              }"
            />
          </view>

          <!-- Category Rows -->
          <view class="cat-list">
            <view v-for="cat in insights.categories" :key="cat.category" class="cat-row">
              <view class="cat-row-top">
                <view class="cat-left">
                  <view
                    class="cat-icon"
                    :style="{ backgroundColor: getCategoryBg(cat.category) }"
                  >
                    <text
                      class="cat-icon-text"
                      :style="{ color: getCategoryColor(cat.category) }"
                    >
                      {{ getCategoryIcon(cat.category) }}
                    </text>
                  </view>
                  <view class="cat-meta">
                    <text class="cat-name">{{ cat.category }}</text>
                    <text class="cat-count">{{ cat.count }} {{ cat.count === 1 ? "txn" : "txns" }}</text>
                  </view>
                </view>

                <view class="cat-right">
                  <text class="cat-pct">{{ cat.percentage }}%</text>
                  <text class="cat-amt">{{ formatMoney(cat.amount) }} ETB</text>
                </view>
              </view>

              <view class="progress-track">
                <view
                  class="progress-fill"
                  :style="{
                    width: cat.percentage + '%',
                    backgroundColor: getCategoryColor(cat.category),
                  }"
                />
              </view>
            </view>
          </view>
        </view>

        <view v-else class="empty-inline">
          <text class="empty-inline-text">No expenses recorded in this period.</text>
        </view>
      </view>

      <!-- Monthly Income vs Spending Bar Chart -->
      <view v-if="insights.monthly.length > 0" class="section-card">
        <view class="section-header">
          <text class="section-title">Monthly Chart Report</text>
          <view class="legend-row">
            <view class="legend-item">
              <view class="legend-dot legend-dot--income" />
              <text class="legend-label">Income</text>
            </view>
            <view class="legend-item">
              <view class="legend-dot legend-dot--pay" />
              <text class="legend-label">Pay</text>
            </view>
          </view>
        </view>

        <view class="chart-area">
          <view v-for="m in insights.monthly" :key="m.monthKey" class="chart-group">
            <view class="bars-pair">
              <view class="bar-col">
                <text class="bar-val">{{ compactAmount(m.income) }}</text>
                <view class="bar-track">
                  <view
                    class="bar-fill bar-fill--income"
                    :style="{ height: getBarHeight(m.income) }"
                  />
                </view>
              </view>
              <view class="bar-col">
                <text class="bar-val">{{ compactAmount(m.pay) }}</text>
                <view class="bar-track">
                  <view
                    class="bar-fill bar-fill--pay"
                    :style="{ height: getBarHeight(m.pay) }"
                  />
                </view>
              </view>
            </view>
            <text class="chart-month">{{ m.monthLabel }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Filter Bottom Sheet -->
    <filter-sheet
      v-if="showFilterSheet"
      :visible="showFilterSheet"
      :start-date="startDate"
      :end-date="endDate"
      :preset-days="presetDays"
      :category="category"
      @apply="applyFilter"
      @close="showFilterSheet = false"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import {
  CATEGORY_STYLE,
  DATE_PRESETS,
  fetchTransactionInsights,
  formatDateDisplay,
  formatMoney,
  getPresetRange,
  type InsightsResponse,
  type TransactionCategory,
  type WalletType,
} from "../../data/transactions";
import WalletTabs from "@/components/wallet-tabs/wallet-tabs.vue";
import SearchBar from "@/components/search-bar/search-bar.vue";
import FilterSheet from "@/components/filter-sheet/filter-sheet.vue";
import type { FilterPayload } from "@/components/filter-sheet/filter-sheet.vue";

const SEARCH_DEBOUNCE_MS = 300;

const defaultRange = getPresetRange(30);

const wallet = ref<WalletType>("main");
const startDate = ref(defaultRange.start);
const endDate = ref(defaultRange.end);
const presetDays = ref<number | null>(30);
const category = ref<TransactionCategory>("All");
const query = ref("");

const showFilterSheet = ref(false);

const insights = ref<InsightsResponse | null>(null);
const isLoading = ref(false);
const errorMessage = ref("");

const periodLabel = computed(
  () => `${formatDateDisplay(startDate.value)} - ${formatDateDisplay(endDate.value)}`
);

const hasCustomFilter = computed(
  () => category.value !== "All" || presetDays.value === null,
);

const activeFilterLabel = computed(() => {
  const parts: string[] = [];
  if (presetDays.value && presetDays.value !== 30) {
    parts.push(`Last ${presetDays.value}d`);
  } else if (!presetDays.value) {
    parts.push(periodLabel.value);
  }
  if (category.value !== "All") {
    parts.push(category.value);
  }
  return parts.join(" · ") || "Filtered";
});

/** Reverse-lookup which preset (if any) produced a given date range. */
function matchPreset(start: string, end: string): number | null {
  for (const preset of DATE_PRESETS) {
    const range = getPresetRange(preset.days);
    if (range.start === start && range.end === end) {
      return preset.days;
    }
  }
  return null;
}

function switchWallet(target: WalletType) {
  if (wallet.value === target) return;
  wallet.value = target;
  loadInsights();
}

function applyFilter(payload: FilterPayload) {
  startDate.value = payload.startDate;
  endDate.value = payload.endDate;
  presetDays.value = payload.presetDays;
  category.value = payload.category;
  showFilterSheet.value = false;
  loadInsights();
}

function resetFilters() {
  const range = getPresetRange(30);
  startDate.value = range.start;
  endDate.value = range.end;
  presetDays.value = 30;
  category.value = "All";
  loadInsights();
}

// Debounced search reload (activated after onLoad so the initial
// query assignment does not trigger a duplicate fetch)
let initialized = false;
let searchTimer: ReturnType<typeof setTimeout> | null = null;
watch(query, () => {
  if (!initialized) return;
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadInsights();
  }, SEARCH_DEBOUNCE_MS);
});

const maxMonthlyValue = computed(() => {
  if (!insights.value?.monthly.length) return 1;
  let max = 1;
  for (const m of insights.value.monthly) {
    if (m.income > max) max = m.income;
    if (m.pay > max) max = m.pay;
  }
  return max;
});

function getBarHeight(amount: number): string {
  if (amount <= 0) return "4rpx";
  const pct = Math.max(8, Math.round((amount / maxMonthlyValue.value) * 100));
  return `${pct}%`;
}

function compactAmount(amount: number): string {
  if (amount === 0) return "0";
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
  return String(Math.round(amount));
}

function getCategoryColor(cat: Exclude<TransactionCategory, "All">): string {
  return CATEGORY_STYLE[cat]?.color || "#65A824";
}

function getCategoryBg(cat: Exclude<TransactionCategory, "All">): string {
  return CATEGORY_STYLE[cat]?.bg || "#EAF6DF";
}

function getCategoryIcon(cat: Exclude<TransactionCategory, "All">): string {
  return CATEGORY_STYLE[cat]?.icon || "◈";
}

async function loadInsights() {
  isLoading.value = true;
  errorMessage.value = "";
  try {
    insights.value = await fetchTransactionInsights({
      wallet: wallet.value,
      startDate: startDate.value,
      endDate: endDate.value,
      category: category.value,
      query: query.value,
    });
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : "Failed to load insights";
  } finally {
    isLoading.value = false;
  }
}

onLoad((options) => {
  if (options?.wallet === "reward") wallet.value = "reward";
  if (typeof options?.startDate === "string" && options.startDate) {
    startDate.value = options.startDate;
  }
  if (typeof options?.endDate === "string" && options.endDate) {
    endDate.value = options.endDate;
  }
  presetDays.value = matchPreset(startDate.value, endDate.value);
  if (typeof options?.category === "string" && options.category) {
    category.value = decodeURIComponent(options.category) as TransactionCategory;
  }
  if (typeof options?.query === "string") {
    query.value = decodeURIComponent(options.query);
  }
  loadInsights();
  initialized = true;
});
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 24rpx 48rpx;
  background-color: var(--bg-page);
}

/* Top Bar */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.top-tabs {
  flex: 1;
  min-width: 0;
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
  background-color: var(--bg-card);
  border: 2rpx solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-btn--active {
  border-color: var(--brand-primary);
  background-color: var(--brand-primary-light);
}

.icon-glyph {
  font-size: 30rpx;
  color: var(--text-primary);
  font-weight: 600;
}

.state-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 64rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.state-text {
  font-size: 28rpx;
  color: #6b7280;
}

.error-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #991b1b;
}

.error-desc {
  font-size: 24rpx;
  color: #b91c1c;
}

.retry-btn {
  margin-top: 8rpx;
  padding: 14rpx 36rpx;
  border-radius: 12rpx;
  background-color: #76b82a;
}

.retry-btn-text {
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 600;
}

.content-wrap {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

/* Summary Card */
.summary-card {
  background: linear-gradient(135deg, #7ec22f 0%, #64a320 100%);
  border-radius: 20rpx;
  padding: 26rpx 28rpx;
  box-shadow: 0 8rpx 20rpx rgba(100, 163, 32, 0.18);
}

.summary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.summary-heading {
  font-size: 28rpx;
  font-weight: 700;
  color: #ffffff;
}

.summary-count {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.88);
}

.summary-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.summary-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.summary-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.85);
}

.summary-val {
  font-size: 28rpx;
  font-weight: 700;
  color: #ffffff;
}

/* Section Card */
.section-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
}

.section-sub {
  font-size: 26rpx;
  font-weight: 600;
  color: #4b5563;
}

/* Stacked Segment Bar */
.stacked-bar {
  display: flex;
  height: 20rpx;
  border-radius: 999rpx;
  overflow: hidden;
  gap: 4rpx;
  margin-bottom: 28rpx;
  background-color: #f3f4f6;
}

.stacked-seg {
  height: 100%;
}

/* Category Breakdown */
.cat-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.cat-row {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.cat-row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cat-left {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.cat-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cat-icon-text {
  font-size: 28rpx;
  font-weight: 700;
}

.cat-meta {
  display: flex;
  flex-direction: column;
  gap: 2rpx;
}

.cat-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
}

.cat-count {
  font-size: 22rpx;
  color: #6b7280;
}

.cat-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2rpx;
}

.cat-pct {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
}

.cat-amt {
  font-size: 22rpx;
  color: #6b7280;
}

.progress-track {
  height: 12rpx;
  border-radius: 999rpx;
  background-color: #f1f5f1;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999rpx;
}

.empty-inline {
  padding: 36rpx 0;
  text-align: center;
}

.empty-inline-text {
  font-size: 26rpx;
  color: #6b7280;
}

/* Monthly Bar Chart */
.legend-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.legend-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
}

.legend-dot--income {
  background-color: #76b82a;
}

.legend-dot--pay {
  background-color: #f97316;
}

.legend-label {
  font-size: 22rpx;
  color: #4b5563;
}

.chart-area {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  padding-top: 16rpx;
  border-bottom: 2rpx solid #e5e7eb;
}

.chart-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  flex: 1;
}

.bars-pair {
  display: flex;
  align-items: flex-end;
  gap: 12rpx;
  height: 240rpx;
}

.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  gap: 6rpx;
}

.bar-val {
  font-size: 20rpx;
  color: #6b7280;
}

.bar-track {
  width: 34rpx;
  height: 190rpx;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar-fill {
  width: 100%;
  border-top-left-radius: 8rpx;
  border-top-right-radius: 8rpx;
}

.bar-fill--income {
  background-color: #76b82a;
}

.bar-fill--pay {
  background-color: #f97316;
}

.chart-month {
  font-size: 24rpx;
  font-weight: 600;
  color: #374151;
  padding-bottom: 12rpx;
}
</style>
