<template>
  <svg
    v-if="type === 'trainer'"
    viewBox="0 0 600 300"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
    class="pointer-events-none absolute inset-0 size-full"
  >
    <rect
      class="fill-[oklch(0.96_0_0)] dark:fill-[oklch(0.25_0_0)]"
      width="600"
      height="174"
    />
    <rect
      class="fill-[oklch(0.87_0_0)] dark:fill-[oklch(0.31_0_0)]"
      y="174"
      width="600"
      height="126"
    />
    <rect
      class="fill-[oklch(0.91_0_0)] dark:fill-[oklch(0.28_0_0)]"
      y="132"
      width="600"
      height="42"
    />
    <g
      class="fill-none stroke-[oklch(0.97_0_0)] stroke-3 dark:stroke-[oklch(0.38_0_0)]"
    >
      <path d="M110 190 H490 L560 290 H40 Z" />
      <path d="M300 190 V290" />
      <ellipse
        cx="300"
        cy="238"
        rx="70"
        ry="22"
      />
    </g>
  </svg>
  <svg
    v-else
    viewBox="0 0 600 300"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
    class="pointer-events-none absolute inset-0 size-full"
  >
    <rect
      class="fill-[oklch(0.94_0.03_145)] dark:fill-[oklch(0.27_0.03_145)]"
      width="600"
      height="174"
    />
    <rect
      class="fill-[oklch(0.79_0.07_145)] dark:fill-[oklch(0.33_0.05_145)]"
      y="174"
      width="600"
      height="126"
    />
    <g class="fill-[oklch(0.98_0.01_145)] dark:fill-[oklch(0.34_0.02_145)]">
      <rect
        x="70"
        y="34"
        width="96"
        height="22"
        rx="11"
      />
      <rect
        x="380"
        y="58"
        width="128"
        height="26"
        rx="13"
      />
    </g>
    <g class="fill-[oklch(0.86_0.06_145)] dark:fill-[oklch(0.3_0.04_145)]">
      <ellipse
        cx="130"
        cy="178"
        rx="210"
        ry="46"
      />
      <ellipse
        cx="470"
        cy="180"
        rx="230"
        ry="40"
      />
    </g>
    <path
      class="fill-[oklch(0.7_0.09_145)] dark:fill-[oklch(0.4_0.06_145)]"
      d="M60 236 l8 -16 l8 16 z M84 240 l7 -13 l7 13 z M300 262 l8 -16 l8 16 z M520 222 l8 -16 l8 16 z M542 226 l7 -13 l7 13 z M420 276 l8 -16 l8 16 z"
    />
  </svg>
</template>

<script setup lang="ts">
import type { BattleType } from '../../types/battle';

defineProps<{
  type: BattleType;
}>();
</script>
