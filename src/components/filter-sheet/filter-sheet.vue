<!--
  Filter bottom sheet:
  - Keeps local draft refs (draftStartDate, draftEndDate, draftPresetDays, draftCategory)
    so the parent list only reloads when the user taps "Confirm" (emit("apply", ...)).
-->
<template>
  <view class="sheet-mask" @click="emit('close')">
    <view class="sheet-panel" @click.stop>
      <view class="sheet-handle" />
      <text class="sheet-title">Filter</text>
      <view class="sheet-section">
        <text class="section-label">Transaction Date</text>
        <pill-select
          class="preset-grid"
          :options="presetOptions"
          :model-value="draftPresetDays === null ? '' : String(draftPresetDays)"
          @update:model-value="selectPreset"
        />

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
        <pill-select
          :options="categoryOptions"
          :model-value="draftCategory"
          :columns="3"
          @update:model-value="draftCategory = $event as TransactionCategory"
        />
      </view>

      <view class="sheet-actions">
        <view class="btn-outline" @click="emit('close')">
          <text class="btn-outline-text">Cancel</text>
        </view>
        <view class="btn-primary" @click="apply">
          <text class="btn-primary-text">Confirm</text>
        </view>
      </view>
    </view>

    <date-wheel-picker
      v-if="showDatePicker"
      :visible="showDatePicker"
      :value="pickingTarget === 'start' ? draftStartDate : draftEndDate"
      @confirm="onDateConfirm"
      @close="showDatePicker = false"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import DateWheelPicker from "@/components/date-wheel-picker/date-wheel-picker.vue";
import PillSelect from "@/components/pill-select/pill-select.vue";
import type { PillOption } from "@/components/pill-select/pill-select.vue";
import {
  DATE_PRESETS,
  MAX_RANGE_DAYS,
  TRANSACTION_CATEGORIES,
  diffDaysInclusive,
  formatDateDisplay,
  getPresetRange,
  type TransactionCategory,
} from "@/data/transactions";

export interface FilterPayload {
  startDate: string;
  endDate: string;
  presetDays: number | null;
  category: TransactionCategory;
}

const props = defineProps<{
  visible?: boolean;
  startDate: string;
  endDate: string;
  presetDays: number | null;
  category: TransactionCategory;
}>();

const emit = defineEmits<{
  (e: "apply", payload: FilterPayload): void;
  (e: "close"): void;
}>();

const draftStartDate = ref(props.startDate);
const draftEndDate = ref(props.endDate);
const draftPresetDays = ref<number | null>(props.presetDays);
const draftCategory = ref<TransactionCategory>(props.category);

watch(
  () => props.visible,
  (val) => {
    if (val) {
      draftStartDate.value = props.startDate;
      draftEndDate.value = props.endDate;
      draftPresetDays.value = props.presetDays;
      draftCategory.value = props.category;
    }
  },
);

const presetOptions: PillOption[] = DATE_PRESETS.map((preset) => ({
  label: preset.label,
  value: String(preset.days),
}));

const categoryOptions: PillOption[] = TRANSACTION_CATEGORIES.map((cat) => ({
  label: cat,
  value: cat,
}));

function selectPreset(days: string) {
  const range = getPresetRange(Number(days));
  draftPresetDays.value = Number(days);
  draftStartDate.value = range.start;
  draftEndDate.value = range.end;
}

// Date wheel picker
const showDatePicker = ref(false);
const pickingTarget = ref<"start" | "end">("start");

function openDatePicker(target: "start" | "end") {
  pickingTarget.value = target;
  showDatePicker.value = true;
}

function onDateConfirm(isoDate: string) {
  if (pickingTarget.value === "start") {
    draftStartDate.value = isoDate;
  } else {
    draftEndDate.value = isoDate;
  }
  draftPresetDays.value = null;
  showDatePicker.value = false;
}

function apply() {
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
  emit("apply", {
    startDate: draftStartDate.value,
    endDate: draftEndDate.value,
    presetDays: draftPresetDays.value,
    category: draftCategory.value,
  });
}
</script>

<style scoped>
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
  animation: sheetFadeIn 0.2s ease-out;
}

.sheet-panel {
  background-color: var(--bg-card);
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
  padding: 20rpx 32rpx 44rpx;
  animation: sheetSlideUp 0.26s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes sheetFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes sheetSlideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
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
  color: var(--text-strong);
  margin-bottom: 32rpx;
}

.sheet-section {
  margin-bottom: 32rpx;
}

.section-label {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 18rpx;
}

.preset-grid {
  margin-bottom: 20rpx;
}

.date-range-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 24rpx;
}

.date-box {
  width: 300rpx;
  height: 82rpx;
  box-sizing: border-box;
  padding: 0 20rpx;
  border-radius: 12rpx;
  background-color: var(--bg-field);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.date-text {
  font-size: 26rpx;
  color: var(--text-strong);
}

.date-arrow {
  font-size: 22rpx;
  color: var(--text-secondary);
}

.date-dash {
  font-size: 28rpx;
  color: var(--text-muted);
}

.sheet-actions {
  display: flex;
  align-items: center;
  margin-top: 16rpx;
}

.btn-outline {
  flex: 1;
  height: 84rpx;
  margin-right: 20rpx;
  border-radius: 14rpx;
  border: 2rpx solid var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-outline-text {
  font-size: 30rpx;
  color: var(--brand-primary);
  font-weight: 600;
}

.btn-primary {
  flex: 1;
  height: 84rpx;
  border-radius: 14rpx;
  background-color: var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary-text {
  font-size: 30rpx;
  color: var(--text-on-brand);
  font-weight: 600;
}
</style>
