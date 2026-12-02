<script setup>
defineProps({ kind: { type: String, default: 'workspace' }, compact: Boolean })
</script>
<template>
  <div class="project-art" :class="[kind, { compact }]" aria-hidden="true">
    <template v-if="kind === 'workspace'"
      ><div class="art-browser">
        <div class="art-chrome"><i></i><i></i><i></i><span>工作空间 / 项目概览</span></div>
        <div class="work-layout">
          <aside><b class="work-logo">w.</b><i></i><i></i><i></i><i></i></aside>
          <div class="work-content">
            <small>周三，工作愉快</small>
            <h4>今天，专注重要的事。</h4>
            <div class="work-stats">
              <div><span>进行中</span><b>08</b></div>
              <div><span>待交付</span><b>03</b></div>
              <div><span>已完成</span><b>16</b></div>
            </div>
            <div class="work-tasks">
              <div
                v-for="(label, i) in ['工作台交互优化', '项目资料整理', '组件库更新']"
                :key="label"
              >
                <i :class="{ done: i === 2 }"></i><span>{{ label }}</span
                ><em>{{ ['设计', '协作', '开发'][i] }}</em>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="art-floating-note">
        <span>本周进展</span><b>做完一点，前进一点。</b>
        <div><i></i></div>
        <small>12 / 16 项任务已完成</small>
      </div></template
    >
    <template v-else-if="kind === 'shiwu'"
      ><div class="art-shop">
        <header>拾物<span>日常里的好物</span></header>
        <div class="shop-title">让日子，<br />慢一点。</div>
        <div class="ceramics"><i class="vase"></i><i class="cup"></i><i class="stem"></i></div>
        <footer><span>器物 / 织物 / 日常</span><b>本周精选</b></footer>
      </div>
      <div class="art-swatch"><i></i><i></i><i></i><span>取自自然的颜色</span></div></template
    >
    <template v-else-if="kind === 'observatory'"
      ><div class="art-dashboard">
        <header><b>观测站</b><span>业务概览</span><em>近 7 天</em></header>
        <div class="data-numbers">
          <div><small>访问次数</small><b>24,892</b><span>较上周 +12.8%</span></div>
          <div><small>活跃用户</small><b>8,246</b><span>较上周 +8.3%</span></div>
        </div>
        <div class="chart-caption">访问趋势<span>本周</span></div>
        <svg viewBox="0 0 400 115">
          <defs>
            <linearGradient id="chartfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#8975de" stop-opacity=".3" />
              <stop offset="1" stop-color="#8975de" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 95 C20 95 30 65 55 70 S90 88 115 65 S155 30 180 42 S220 67 245 43 S280 8 310 22 S365 45 400 8V115H0Z"
            fill="url(#chartfill)"
          />
          <path
            d="M0 95 C20 95 30 65 55 70 S90 88 115 65 S155 30 180 42 S220 67 245 43 S280 8 310 22 S365 45 400 8"
            fill="none"
            stroke="#8975de"
            stroke-width="3"
          />
        </svg>
        <div class="chart-axis">
          <span>周一</span><span>周三</span><span>周五</span><span>周日</span>
        </div>
      </div></template
    >
    <template v-else
      ><div class="art-notes">
        <span>山野手记</span>
        <h4>在山里，<br />找到自己的节奏。</h4>
        <div class="mountains"><i></i><i></i><i></i></div>
        <footer>莫干山 · 秋日步道<small>一次不赶时间的出发</small></footer>
      </div></template
    >
  </div>
</template>
