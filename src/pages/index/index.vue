<!--
  Main Transaction History Page:
  - Uses child components (<wallet-tabs>, <summary-card>, <search-bar>, <transaction-list>, etc.)
  - Passes data down via props (":prop") and listens to child events ("@event")
-->
<template>
  <view class="page">
    <!-- Top Bar: Wallet Tabs + Actions -->
    <view class="top-bar">
      <!-- ":model-value" passes the active wallet; "@update:model-value" calls switchWallet when a tab is clicked -->
      <wallet-tabs :model-value="wallet" @update:model-value="switchWallet" />

      <view class="action-icons">
        <view class="icon-btn" @click="showExportSheet = true">
          <text class="icon-glyph">↓</text>
        </view>
        <view
          class="icon-btn"
          :class="{ 'icon-btn--active': hasCustomFilter }"
          @click="showFilterSheet = true"
        >
          <text class="icon-glyph">⫶</text>
        </view>
      </view>
    </view>

    <!-- Summary Card -->
    <summary-card :pay="summary.pay" :income="summary.income" :total="summary.total" />

    <!-- Spending Insights Link -->
    <view class="insights-bar" @click="goInsights">
      <view class="insights-left">
        <text class="insights-icon">📊</text>
        <text class="insights-label">Spending Insights & Chart Report</text>
      </view>
      <text class="insights-arrow">View ›</text>
    </view>

    <!-- Search & Active Filter Bar -->
    <search-bar
      :model-value="searchQuery"
      :filter-label="hasCustomFilter ? activeFilterLabel : null"
      @update:model-value="searchQuery = $event"
      @clear-filter="resetFilters()"
    />

    <!-- Error Banner -->
    <error-banner v-if="errorMessage" :message="errorMessage" @retry="loadTransactions(1, false)" />

    <!-- Loading Skeleton -->
    <skeleton-list v-if="isLoading && transactions.length === 0" />

    <!-- Transaction List Grouped by Month -->
    <view v-else-if="groupedTransactions.length > 0" class="groups-wrap">
      <transaction-list
        :groups="groupedTransactions"
        @select="goDetail"
      />
      <list-footer
        :loaded="transactions.length"
        :total="totalItems"
        :loading-more="isLoadingMore"
        :has-more="hasMore"
        @load-more="loadMore"
      />
    </view>

    <!-- Empty State -->
    <empty-state
      v-else-if="!isLoading"
      title="No transactions found"
      description="Try adjusting your date range, category, or search term."
      :action-text="hasCustomFilter || searchQuery ? 'Reset Filters' : ''"
      @action="resetAll"
    />

    <!-- Filter Bottom Sheet: v-if mounts/unmounts the sheet cleanly when showFilterSheet toggles -->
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

    <!-- Export Bottom Sheet -->
    <export-sheet
      v-if="showExportSheet"
      :visible="showExportSheet"
      @confirm="confirmExport"
      @close="showExportSheet = false"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import {
  formatDateDisplay,
  groupByMonth,
  type TransactionCategory,
} from "@/data/transactions";
import { useTransactionList } from "@/composables/useTransactionList";
import WalletTabs from "@/components/wallet-tabs/wallet-tabs.vue";
import SummaryCard from "@/components/summary-card/summary-card.vue";
import SearchBar from "@/components/search-bar/search-bar.vue";
import ErrorBanner from "@/components/error-banner/error-banner.vue";
import SkeletonList from "@/components/skeleton-list/skeleton-list.vue";
import TransactionList from "@/components/transaction-list/transaction-list.vue";
import ListFooter from "@/components/list-footer/list-footer.vue";
import EmptyState from "@/components/empty-state/empty-state.vue";
import FilterSheet from "@/components/filter-sheet/filter-sheet.vue";
import ExportSheet from "@/components/export-sheet/export-sheet.vue";

const {
  wallet,
  startDate,
  endDate,
  presetDays,
  category,
  searchQuery,
  transactions,
  summary,
  totalItems,
  hasMore,
  isLoading,
  isLoadingMore,
  errorMessage,
  loadTransactions,
  loadMore,
  switchWallet,
  resetFilters,
} = useTransactionList();

// Bottom sheet visibility
const showFilterSheet = ref(false);
const showExportSheet = ref(false);

// Derived view state
const groupedTransactions = computed(() => groupByMonth(transactions.value));

const hasCustomFilter = computed(
  () => category.value !== "All" || presetDays.value !== 30,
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

// Filter sheet
function applyFilter(payload: {
  startDate: string;
  endDate: string;
  presetDays: number | null;
  category: TransactionCategory;
}) {
  startDate.value = payload.startDate;
  endDate.value = payload.endDate;
  presetDays.value = payload.presetDays;
  category.value = payload.category;
  showFilterSheet.value = false;
  loadTransactions(1, false);
}

function resetAll() {
  resetFilters(true);
}

// Export sheet
function confirmExport(mode: "image" | "pdf") {
  showExportSheet.value = false;
  if (mode === "image") {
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

// Navigation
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

onLoad(() => {
  loadTransactions(1, false);
});
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 20rpx 24rpx 48rpx;
  background-color: var(--bg-page);
}

/* Top Bar */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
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

/* Insights Bar */
.insights-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 24rpx;
  border-radius: 16rpx;
  background-color: var(--bg-card);
  border: 2rpx solid var(--border-color);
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
  color: var(--text-primary);
}

.insights-arrow {
  font-size: 24rpx;
  font-weight: 600;
  color: var(--brand-primary-dark);
}

/* Month Groups */
.groups-wrap {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
</style>
