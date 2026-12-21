<script setup lang="ts">
  defineProps<{ icon: string }>();
</script>

<template>
  <svg
    viewBox="0 0 64 64"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    stroke-width="2.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle
      cx="32"
      cy="32"
      r="30"
      stroke-width="2"
    />
    <circle
      cx="32"
      cy="32"
      r="25"
      stroke-dasharray="1 4"
      stroke-width="1.2"
    />

    <g v-if="icon === 'peak'">
      <path d="m12 44 14-23 8 13 6-8 12 18H12Zm8-13 6-2 4 3" />
      <circle
        cx="38"
        cy="19"
        r="3.5"
        fill="currentColor"
      />
    </g>

    <g
      v-else-if="icon === 'world'"
      transform="rotate(-25 32 32)"
    >
      <circle
        cx="32"
        cy="32"
        r="17"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="8"
        ry="17"
      />
      <path d="M15 32h34M20 21q12 6 24 0M20 43q12-6 24 0" />
    </g>

    <g v-else-if="icon === 'music'">
      <path d="M24 43V22l20-5v21M24 28l20-5" />
      <ellipse
        cx="20"
        cy="43"
        rx="5"
        ry="4"
        fill="currentColor"
      />
      <ellipse
        cx="40"
        cy="38"
        rx="5"
        ry="4"
        fill="currentColor"
      />
    </g>

    <g v-else-if="icon === 'campus'">
      <path d="M14 27 32 16l18 11H14Zm1 18h34m-31-4h28M21 27v14m7-14v14m8-14v14m7-14v14" />
    </g>

    <g v-else-if="icon === 'control'">
      <path d="M16 26a15 15 0 0 0 21 21L16 26Zm10 20-3 5h15l-4-3M27 36l7-7" />
      <circle
        cx="35"
        cy="28"
        r="2"
        fill="currentColor"
      />
      <path d="M32 21a10 10 0 0 1 10 10M32 15a16 16 0 0 1 16 16M20 18v6m-3-3h6" />
    </g>

    <g
      v-else-if="icon === 'space'"
      transform="rotate(-34 32 32)"
    >
      <path d="M12 27h10v10H12zm30 0h10v10H42zM26 24h12v16H26zM22 32h4m12 0h4M28 44q4 3 8 0M24 47q8 7 16 0M32 18v6" />
    </g>

    <g v-else-if="icon === 'alarm'">
      <circle
        cx="32"
        cy="33"
        r="14"
      />
      <path d="M32 25v9l6 3M23 44l-2 5m20-5 2 5M15 22l8-7m18 0 8 7" />
    </g>

    <g v-else-if="icon === 'camera'">
      <path d="M18 23h7l3-5h9l3 5h6a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V27a4 4 0 0 1 4-4Z" />
      <circle
        cx="32"
        cy="34"
        r="7.5"
      />
      <path
        d="M28.5 34a3.5 3.5 0 0 1 3.5-3.5M18 19h3"
        stroke-width="2"
      />
      <circle
        cx="44"
        cy="29"
        r="1.6"
        stroke="none"
        fill="currentColor"
      />
    </g>

    <g v-else-if="icon === 'boot'">
      <path d="M16 17q10 6 18 0l-2 16q3 8 11 8c6 0 8 5 3 6H34l-9-4v4h-8l2-15zM20 26l5 5 6-6" />
    </g>

    <g v-else-if="icon === 'swim'">
      <circle
        cx="41"
        cy="27"
        r="4"
      />
      <path d="m21 34 10-8-8-6 6-3 10 6-7 10M14 36q4 5 9 0t9 0 9 0 9 0M16 43q4 4 8 0t8 0 8 0 8 0" />
    </g>

    <g v-else-if="icon === 'ski'">
      <path d="m14 42 30 6q5 1 7-4M29 18l-8 9 14 4-7 10M32 23l5 4 8-3M15 24l22 3" />
      <circle
        cx="37"
        cy="16"
        r="3"
      />
    </g>

    <g v-else><path d="M15 34l5-13 9 6 4-3q2 11 11 12 7 1 6 8H15Zm0 5h34M30 31l5-3m-2 7 5-3" /></g>
  </svg>
</template>
