<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal detail-modal">
      <div class="modal-header">
        <h3 class="modal-title">书籍详情</h3>
        <button class="btn-icon" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <div class="detail-content">
          <div class="detail-cover">
            <img v-if="book.cover" :src="book.cover" :alt="book.title" />
            <div v-else class="cover-large">
              <span>{{ book.title.charAt(0) }}</span>
            </div>
          </div>
          <div class="detail-info">
            <h2 class="detail-title">{{ book.title }}</h2>
            <p class="detail-sub" v-if="book.author">作者：{{ book.author }}</p>
            <p class="detail-sub" v-if="book.publisher">出版社：{{ book.publisher }}</p>
            <p class="detail-sub" v-if="book.isbn">ISBN：{{ book.isbn }}</p>
            <p class="detail-sub" v-if="book.price > 0">购买价格：¥{{ book.price.toFixed(2) }}</p>
            <p class="detail-sub" v-if="book.purchaseDate">购买日期：{{ book.purchaseDate }}</p>
            <div class="detail-meta">
              <span class="badge" :class="'badge-' + book.readingStatus">
                {{ statusText[book.readingStatus] }}
              </span>
              <div class="rating-display">
                <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= book.rating }">★</span>
                <span class="rating-text" v-if="book.rating > 0">{{ book.rating }} 分</span>
              </div>
            </div>
            <div v-if="book.tags" class="detail-tags">
              <span v-for="tag in parseTags(book.tags)" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
        <div v-if="book.notes" class="detail-section">
          <h4 class="section-title">📝 笔记</h4>
          <div class="notes-content">{{ book.notes }}</div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-danger" @click="$emit('delete', book.id)">删除</button>
        <button class="btn btn-primary" @click="$emit('edit')">编辑</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Book } from '@shared/types'

defineProps<{
  book: Book
}>()

defineEmits<{
  close: []
  edit: []
  delete: [id: number]
}>()

const statusText: Record<string, string> = {
  unread: '未读',
  reading: '在读',
  read: '已读'
}

function parseTags(tagsStr: string): string[] {
  return tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : []
}
</script>

<style scoped>
.detail-modal {
  max-width: 720px;
}

.detail-content {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
}

.detail-cover {
  flex-shrink: 0;
}

.detail-cover img {
  width: 160px;
  height: 220px;
  object-fit: cover;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.cover-large {
  width: 160px;
  height: 220px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 64px;
  font-weight: bold;
  box-shadow: var(--shadow);
}

.detail-info {
  flex: 1;
}

.detail-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 12px;
}

.detail-sub {
  color: var(--text-light);
  margin-bottom: 6px;
  font-size: 14px;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 16px 0;
}

.rating-display {
  display: flex;
  align-items: center;
  gap: 6px;
}

.rating-display .star {
  font-size: 18px;
  color: #ddd;
}

.rating-display .star.filled {
  color: #f39c12;
}

.rating-text {
  color: var(--text-light);
  font-size: 14px;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.detail-section {
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}

.notes-content {
  background: var(--bg);
  padding: 16px;
  border-radius: var(--radius-sm);
  line-height: 1.8;
  white-space: pre-wrap;
  color: var(--text);
}
</style>
