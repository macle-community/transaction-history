<!--
  Vue Single File Component (SFC) has 3 sections:
  1. <template>       -> HTML/uni-app markup & reactive bindings
  2. <script setup>   -> Component logic, props, state, and events
  3. <style scoped>   -> CSS scoped only to this component
-->
<template>
  <view>
    <!--
      Reusable BottomSheet wrapper:
      - ":show-handle" / ":z-index" use ":" (v-bind) to pass JS booleans/numbers instead of strings
      - "@close" listens for the "close" event emitted by BottomSheet and forwards it to our parent
    -->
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

    <!--
      uni-app wheel picker:
      - ":value" binds the currently selected [dayIndex, monthIndex, yearIndex] tuple
      - "@change" runs onWheelChange whenever the user scrolls any column
    -->
    <picker-view
      class="date-wheel"
      indicator-style="height: 80rpx;"
      :value="pickerValue"
      @change="onWheelChange"
    >
      <!-- "v-for" loops over an array; ":key" gives Vue a unique ID to track each item efficiently -->
      <picker-view-column>
        <view v-for="(d, i) in pickerDays" :key="d" class="wheel-item">
          <!-- ":class" conditionally applies "wheel-text--active" when this row index matches the selected day -->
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

    <!-- Named slot "#actions": injects these buttons into BottomSheet's <slot name="actions" /> -->
    <template #actions>
      <view class="sheet-actions">
        <view class="btn-outline" @click="emit('close')">
          <text class="btn-outline-text">Cancel</text>
        </view>
        <view class="btn-primary" @click="confirm">
          <text class="btn-primary-text">OK</text>
        </view>
      </view>
    </template>
  </bottom-sheet>
  </view>
</template>

<!-- "setup" lets us write Composition API code directly without returning an object; "lang='ts'" enables TypeScript -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import BottomSheet from "@/components/bottom-sheet/bottom-sheet.vue";

// defineProps declares inputs passed from the parent; withDefaults supplies fallback values for optional props
const props = withDefaults(
  defineProps<{
    visible?: boolean;
    /** Currently selected ISO date (YYYY-MM-DD) */
    value: string;
  }>(),
  {
    visible: false,
  },
);

// defineEmits declares custom events this component can send back up to its parent via emit(...)
const emit = defineEmits<{
  (e: "confirm", isoDate: string): void;
  (e: "close"): void;
}>();

const pickerYears = ["2022", "2023", "2024", "2025", "2026"];
const pickerMonths = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

// Converts an ISO date string ("YYYY-MM-DD") into [dayIndex, monthIndex, yearIndex] for <picker-view>
function syncFromValue(val?: string): [number, number, number] {
  if (!val) return [0, 0, 0];
  const [y, m, d] = val.split("-");
  return [
    Math.max(0, Number(d) - 1),
    Math.max(0, pickerMonths.indexOf(m ?? "")),
    Math.max(0, pickerYears.indexOf(y ?? "")),
  ];
}

// ref() creates a reactive variable; Vue automatically updates the UI when pickerValue.value changes
const pickerValue = ref<[number, number, number]>(syncFromValue(props.value));

// watch() runs a callback whenever a reactive source (here props.visible) changes
watch(
  () => props.visible,
  (val) => {
    if (val) pickerValue.value = syncFromValue(props.value);
  },
);

// computed() derives a cached reactive value that recalculates only when its dependencies (pickerValue) change
const daysInSelectedMonth = computed(() => {
  const year = Number(pickerYears[pickerValue.value[2]] || pickerYears[pickerYears.length - 1]);
  const month = Number(pickerMonths[pickerValue.value[1]] || "1");
  return new Date(year, month, 0).getDate();
});

const pickerDays = computed(() =>
  Array.from({ length: daysInSelectedMonth.value }, (_, i) => String(i + 1).padStart(2, "0")),
);

// Updates pickerValue on scroll and clamps the day index if the user switched to a shorter month (e.g. Feb)
function onWheelChange(e: { detail: { value: number[] } }) {
  const [rawDay, monthIdx, yearIdx] = e.detail.value;
  const maxDays = daysInSelectedMonth.value;
  pickerValue.value = [Math.min(rawDay, maxDays - 1), monthIdx, yearIdx];
}

// Builds the selected "YYYY-MM-DD" string and sends it to the parent via the "confirm" event
function confirm() {
  const [dayIdx, monthIdx, yearIdx] = pickerValue.value;
  const y = pickerYears[yearIdx] || pickerYears[pickerYears.length - 1];
  const m = pickerMonths[monthIdx] || "01";
  const d = pickerDays.value[dayIdx] || "01";
  emit("confirm", `${y}-${m}-${d}`);
}
</script>

<!-- "scoped" isolates these CSS classes so they only style elements in this component -->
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

.sheet-actions {
  display: flex;
  align-items: center;
  width: 100%;
  margin-top: 12rpx;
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
