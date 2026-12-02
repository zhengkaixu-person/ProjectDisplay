<script setup>
defineProps({ name: String, size: { type: [Number, String], default: 20 } })
const paths = {
  arrow: 'M7 17 17 7M7 7h10v10',
  next: 'm9 5 7 7-7 7',
  back: 'm15 5-7 7 7 7',
  close: 'm6 6 12 12M6 18 18 6',
  folder: 'M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9H3Z',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  code: 'm8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18',
  clock: 'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  monitor: 'M3 4h18v13H3Zm5 17h8m-4-4v4',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm3 3h4m-3 14h2',
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  menu: 'M4 6h16M4 12h16M4 18h16',
  check: 'm5 12 4 4L19 6',
  plus: 'M12 5v14M5 12h14',
  logout: 'M9 3H4v18h5m5-14 5 5-5 5M8 12h12',
  lock: 'M6 10h12v11H6Zm2 0V6a4 4 0 0 1 8 0v4m-4 4v3',
  copy: 'M8 8h13v13H8ZM4 16H2V2h14v2',
  play: 'm8 5 12 7-12 7Z',
  expand: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
  refresh: 'M20 7a9 9 0 1 0 1 8M20 2v6h-6',
  image: 'M3 3h18v18H3Zm0 14 5-5 4 4 4-6 5 7M8 7h.01',
  settings:
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M10 2h4l1 4 4 1 3 3v4l-3 3-4 1-1 4h-4l-1-4-4-1-3-3v-4l3-3 4-1Z',
  ticket: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4Zm12 0v3m0 3v2m0 3v3',
  edit: 'm16 3 5 5-12 12-6 1 1-6Zm-2 2 5 5',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
}
</script>
<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name] || paths.folder" />
  </svg>
</template>
