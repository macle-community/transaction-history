<template>
  <bottom-sheet
    title="Choose Time"
    :show-handle="false"
    :z-index="1100"
    @close="emit('close')"
  >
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

    <template #actions>
      <view class="btn-outline" @click="emit('close')">
        <text class="btn-outline-text">Cancel</text>
      </view>
      <view class="btn-primary" @click="confirm">
        <text class="btn-primary-text">OK</text>
      </view>
    </template>
  </bottom-sheet>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import BottomSheet from "@/components/bottom-sheet/bottom-sheet.vue";

const props = defineProps<{
  /** Currently selected ISO date (YYYY-MM-DD) */
  value: string;
}>();

const emit = defineEmits<{
  (e: "confirm", isoDate: string): void;
  (e: "close"): void;
}>();

const pickerYears = ["2022", "2023", "2024", "2025", "2026"];
const pickerMonths = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

const [initYear, initMonth, initDay] = props.value.split("-");
const pickerValue = ref<[number, number, number]>([
  Math.max(0, Number(initDay) - 1),
  Math.max(0, pickerMonths.indexOf(initMonth ?? "")),
  Math.max(0, pickerYears.indexOf(initYear ?? "")),
]);

const daysInSelectedMonth = computed(() => {
  const year = Number(pickerYears[pickerValue.value[2]] || pickerYears[pickerYears.length - 1]);
  const month = Number(pickerMonths[pickerValue.value[1]] || "1");
  return new Date(year, month, 0).getDate();
});

const pickerDays = computed(() =>
  Array.from({ length: daysInSelectedMonth.value }, (_, i) => String(i + 1).padStart(2, "0")),
);

function onWheelChange(e: { detail: { value: number[] } }) {
  const [rawDay, monthIdx, yearIdx] = e.detail.value;
  const maxDays = daysInSelectedMonth.value;
  pickerValue.value = [Math.min(rawDay, maxDays - 1), monthIdx, yearIdx];
}

function confirm() {
  const [dayIdx, monthIdx, yearIdx] = pickerValue.value;
  const y = pickerYears[yearIdx] || pickerYears[pickerYears.length - 1];
  const m = pickerMonths[monthIdx] || "01";
  const d = pickerDays.value[dayIdx] || "01";
  emit("confirm", `${y}-${m}-${d}`);
}
</script>

<style scoped>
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
  color: var(--text-primary);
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
  color: var(--text-faint);
}

.wheel-text--active {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--brand-primary);
}

.btn-outline {
  flex: 1;
  height: 84rpx;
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
