<!-- Root application component: runs global lifecycle hooks and defines shared CSS variables -->
<script setup lang="ts">
// onLaunch is a uni-app lifecycle hook that runs once when the miniapp starts
import { onLaunch } from "@dcloudio/uni-app";

onLaunch(() => {
  console.log("Transaction History MiniApp launched");
});
</script>

<style>
/* Design tokens — consumed by pages & components via CSS custom properties */
page {
  --brand-primary: #76b82a;
  --brand-primary-dark: #589d1e;
  --brand-primary-light: #eef7e3;
  --brand-gradient-start: #7ec22f;
  --brand-gradient-end: #64a320;
  --bg-page: #f5f7f5;
  --bg-card: #ffffff;
  --bg-field: #f3f4f6;
  --bg-subtle: #fafcfa;
  --bg-row-border: #f3f5f3;
  --border-color: #e7ece7;
  --border-subtle: #f1f4f1;
  --text-strong: #111827;
  --text-primary: #1f2937;
  --text-secondary: #4b5563;
  --text-muted: #6b7280;
  --text-faint: #9ca3af;
  --text-on-brand: #ffffff;
  --danger: #dc2626;
  --danger-bg: #fef2f2;
  --danger-border: #fecaca;
  --danger-text: #991b1b;
  --danger-text-light: #b91c1c;

  background-color: #f5f7f5;
  color: #1a241a;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 28rpx;
  box-sizing: border-box;
}

view,
text,
input,
button {
  box-sizing: border-box;
}

button::after {
  border: none;
}
</style>
