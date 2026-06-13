<template>
  <div class="view-container">
    <header class="view-header">
      <h1>📊 统计</h1>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="handleImport">📥 导入数据</button>
        <button class="btn btn-primary" @click="handleExport">📤 导出数据</button>
      </div>
    </header>

    <div class="stats-overview">
      <div class="stat-card card">
        <div class="stat-icon books">📚</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.totalBooks }}</div>
          <div class="stat-label">藏书总量</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon read">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.readBooks }}</div>
          <div class="stat-label">已读完</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon reading">📖</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.readingBooks }}</div>
          <div class="stat-label">在读</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon unread">📕</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.unreadBooks }}</div>
          <div class="stat-label">未读</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon money">💰</div>
        <div class="stat-info">
          <div class="stat-value">¥{{ stats.totalPrice.toFixed(0) }}</div>
          <div class="stat-label">累计花费</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon borrow">📤</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.borrowedCount }}</div>
          <div class="stat-label">借出中</div>
        </div>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stats-section card">
        <h2 class="section-title">📈 阅读进度</h2>
        <div class="reading-progress">
          <div class="progress-ring">
            <svg viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#e1e8ed"
                stroke-width="10"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                :stroke="readPercent >= 50 ? '#27ae60' : readPercent >= 25 ? '#e67e22' : '#e74c3c'"
                stroke-width="10"
                stroke-linecap="round"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="offset"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div class="progress-text">
              <span class="percent">{{ readPercent }}%</span>
              <span class="label">阅读完成率</span>
            </div>
          </div>
          <div class="progress-details">
            <div class="detail-row">
              <span class="detail-label">已读完</span>
              <span class="detail-bar">
                <span class="bar-fill read" :style="{ width: barWidth(stats.readBooks) }"></span>
              </span>
              <span class="detail-value">{{ stats.readBooks }} 本</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">在读</span>
              <span class="detail-bar">
                <span class="bar-fill reading" :style="{ width: barWidth(stats.readingBooks) }"></span>
              </span>
              <span class="detail-value">{{ stats.readingBooks }} 本</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">未读</span>
              <span class="detail-bar">
                <span class="bar-fill unread" :style="{ width: barWidth(stats.unreadBooks) }"></span>
              </span>
              <span class="detail-value">{{ stats.unreadBooks }} 本</span>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section card">
        <h2 class="section-title">📅 {{ currentYear }} 年度购书</h2>
        <div class="year-stats">
          <div class="year-stat">
            <span class="year-value">{{ stats.yearPurchaseCount }}</span>
            <span class="year-label">购入数量</span>
          </div>
          <div class="year-stat">
            <span class="year-value">¥{{ stats.yearPurchasePrice.toFixed(2) }}</span>
            <span class="year-label">花费金额</span>
          </div>
          <div class="year-stat">
            <span class="year-value">¥{{ avgPrice }}</span>
            <span class="year-label">平均单价</span>
          </div>
        </div>
        <div class="year-books" v-if="yearBooks.length">
          <h3 class="subtitle">今年购入的书：</h3>
          <div class="year-book-list">
            <div v-for="book in yearBooks.slice(0, 10)" :key="book.id" class="year-book-item">
              <span class="yb-title">{{ book.title }}</span>
              <span class="yb-date">{{ book.purchaseDate?.slice(5) }}</span>
              <span class="yb-price">¥{{ book.price.toFixed(2) }}</span>
            </div>
            <div v-if="yearBooks.length > 10" class="more-text">
              还有 {{ yearBooks.length - 10 }} 本...
            </div>
          </div>
        </div>
        <div v-else class="empty-mini">今年还没有购入新书</div>
      </div>

      <div class="stats-section card">
        <h2 class="section-title">
          ⚠️ 重复书籍提醒
          <span v-if="stats.duplicateBooks.length" class="badge-count">{{ duplicateGroupCount }} 组</span>
        </h2>
        <div v-if="duplicateGroupCount === 0" class="empty-mini">
          没有发现重复的书籍，书架很整洁！
        </div>
        <div v-else class="duplicate-list">
          <div v-for="(group, key) in duplicateGroups" :key="key" class="duplicate-group">
            <div class="dup-title">{{ key }}</div>
            <div class="dup-items">
              <div v-for="book in group" :key="book.id" class="dup-item">
                <span>📘 {{ book.title }}</span>
                <span v-if="book.publisher" class="dup-info">{{ book.publisher }}</span>
                <span v-if="book.purchaseDate" class="dup-info">购于 {{ book.purchaseDate }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section card">
        <h2 class="section-title">🔔 借阅提醒</h2>
        <div class="borrow-stats">
          <div class="borrow-stat active">
            <span class="bs-icon">📤</span>
            <span class="bs-value">{{ stats.borrowedCount }}</span>
            <span class="bs-label">借出中</span>
          </div>
          <div class="borrow-stat overdue" v-if="stats.overdueCount > 0">
            <span class="bs-icon">⚠️</span>
            <span class="bs-value">{{ stats.overdueCount }}</span>
            <span class="bs-label">已逾期</span>
          </div>
        </div>
        <div v-if="overdueBorrows.length" class="overdue-list">
          <h3 class="subtitle">逾期书籍：</h3>
          <div v-for="record in overdueBorrows" :key="record.id" class="overdue-item">
            <span class="ov-title">{{ getBookTitle(record.bookId) }}</span>
            <span class="ov-borrower">借给：{{ record.borrower }}</span>
            <span class="ov-due overdue-text">应还：{{ record.dueDate }}</span>
          </div>
        </div>
        <div v-else class="empty-mini">没有逾期书籍</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Statistics, Book, BorrowRecord } from '@shared/types'

const stats = ref<Statistics>({
  totalBooks: 0,
  readBooks: 0,
  readingBooks: 0,
  unreadBooks: 0,
  totalPrice: 0,
  yearPurchaseCount: 0,
  yearPurchasePrice: 0,
  duplicateBooks: [],
  borrowedCount: 0,
  overdueCount: 0
})

const yearBooks = ref<Book[]>([])
const overdueBorrows = ref<BorrowRecord[]>([])
const books = ref<Book[]>([])
const currentYear = new Date().getFullYear()

const circumference = 2 * Math.PI * 50

const readPercent = computed(() => {
  if (stats.value.totalBooks === 0) return 0
  return Math.round((stats.value.readBooks / stats.value.totalBooks) * 100)
})

const offset = computed(() => {
  return circumference - (readPercent.value / 100) * circumference
})

const avgPrice = computed(() => {
  if (stats.value.yearPurchaseCount === 0) return '0.00'
  return (stats.value.yearPurchasePrice / stats.value.yearPurchaseCount).toFixed(2)
})

const duplicateGroups = computed(() => {
  const groups: Record<string, Book[]> = {}
  for (const book of stats.value.duplicateBooks) {
    const key = `${book.title}${book.author ? ' - ' + book.author : ''}`
    if (!groups[key]) groups[key] = []
    groups[key].push(book)
  }
  return groups
})

const duplicateGroupCount = computed(() => Object.keys(duplicateGroups.value).length)

function barWidth(count: number): string {
  if (stats.value.totalBooks === 0) return '0%'
  return `${(count / stats.value.totalBooks) * 100}%`
}

function getBookTitle(bookId: number): string {
  const book = books.value.find(b => b.id === bookId)
  return book ? book.title : '未知书籍'
}

async function loadData() {
  stats.value = await window.api.stats.get()
  yearBooks.value = await window.api.stats.yearBooks(currentYear)
  overdueBorrows.value = await window.api.borrows.overdue()
  books.value = await window.api.books.list()
}

async function handleExport() {
  const result = await window.api.data.export()
  if (result) {
    alert(`数据已导出到：${result}`)
  }
}

async function handleImport() {
  if (!confirm('导入数据会添加新书籍，是否继续？')) return
  const count = await window.api.data.import()
  if (count !== null) {
    alert(`成功导入 ${count} 本书籍`)
    await loadData()
  }
}

onMounted(loadData)
</script>

<style scoped>
.view-container {
  height: 100%;
  padding: 24px;
  overflow-y: auto;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.view-header h1 {
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.stat-icon.books { background: #e8f0fe; }
.stat-icon.read { background: #e8f8f0; }
.stat-icon.reading { background: #fff4e5; }
.stat-icon.unread { background: #fde8e8; }
.stat-icon.money { background: #f3e8ff; }
.stat-icon.borrow { background: #e0f7fa; }

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: var(--text-light);
  margin-top: 2px;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.stats-section {
  padding: 20px;
}

.section-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge-count {
  background: var(--warning);
  color: white;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 500;
}

.reading-progress {
  display: flex;
  align-items: center;
  gap: 32px;
}

.progress-ring {
  position: relative;
  width: 140px;
  height: 140px;
  flex-shrink: 0;
}

.progress-ring svg {
  width: 100%;
  height: 100%;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.progress-text .percent {
  font-size: 32px;
  font-weight: 700;
  display: block;
  line-height: 1;
}

.progress-text .label {
  font-size: 12px;
  color: var(--text-light);
}

.progress-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-label {
  width: 50px;
  font-size: 13px;
  color: var(--text-light);
}

.detail-bar {
  flex: 1;
  height: 8px;
  background: var(--border);
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s;
}

.bar-fill.read { background: #27ae60; }
.bar-fill.reading { background: #e67e22; }
.bar-fill.unread { background: #e74c3c; }

.detail-value {
  width: 60px;
  text-align: right;
  font-size: 13px;
  font-weight: 500;
}

.year-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
  padding: 16px;
  background: var(--bg);
  border-radius: var(--radius);
}

.year-stat {
  text-align: center;
}

.year-value {
  display: block;
  font-size: 22px;
  font-weight: 700;
  color: var(--primary);
}

.year-label {
  font-size: 12px;
  color: var(--text-light);
}

.subtitle {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--text-light);
}

.year-book-list {
  max-height: 240px;
  overflow-y: auto;
}

.year-book-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-light);
  font-size: 13px;
  gap: 12px;
}

.yb-title {
  flex: 1;
  font-weight: 500;
}

.yb-date {
  color: var(--text-muted);
  font-size: 12px;
}

.yb-price {
  color: var(--primary);
  font-weight: 500;
  font-size: 12px;
}

.more-text {
  padding: 10px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}

.empty-mini {
  text-align: center;
  padding: 30px 10px;
  color: var(--text-muted);
  font-size: 13px;
}

.duplicate-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.duplicate-group {
  background: #fff9e6;
  border: 1px solid #f5e6a3;
  border-radius: var(--radius-sm);
  padding: 12px;
}

.dup-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 8px;
  color: #8a6d1a;
}

.dup-items {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dup-item {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12px;
  color: var(--text-light);
}

.dup-info {
  color: var(--text-muted);
}

.borrow-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.borrow-stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background: var(--bg);
  border-radius: var(--radius);
  gap: 4px;
}

.borrow-stat.overdue {
  background: #fde8e8;
}

.bs-icon {
  font-size: 24px;
}

.bs-value {
  font-size: 24px;
  font-weight: 700;
}

.bs-label {
  font-size: 12px;
  color: var(--text-light);
}

.overdue-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.overdue-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #fde8e8;
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.ov-title {
  flex: 1;
  font-weight: 500;
}

.ov-borrower {
  color: var(--text-light);
}

.overdue-text {
  color: #c0392b;
  font-weight: 500;
}

@media (max-width: 960px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
