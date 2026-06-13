<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ book ? '编辑书籍' : '添加书籍' }}</h3>
        <button class="btn-icon" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label class="form-label">书名 *</label>
            <input v-model="form.title" type="text" class="form-control" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">作者</label>
              <input v-model="form.author" type="text" class="form-control" />
            </div>
            <div class="form-group">
              <label class="form-label">出版社</label>
              <input v-model="form.publisher" type="text" class="form-control" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ISBN</label>
              <input v-model="form.isbn" type="text" class="form-control" />
            </div>
            <div class="form-group">
              <label class="form-label">购买价格 (元)</label>
              <input v-model.number="form.price" type="number" step="0.01" min="0" class="form-control" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">购买日期</label>
              <input v-model="form.purchaseDate" type="date" class="form-control" />
            </div>
            <div class="form-group">
              <label class="form-label">阅读状态</label>
              <select v-model="form.readingStatus" class="form-control">
                <option value="unread">未读</option>
                <option value="reading">在读</option>
                <option value="read">已读</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">评分</label>
            <div class="stars">
              <span
                v-for="i in 5"
                :key="i"
                class="star"
                :class="{ filled: i <= form.rating }"
                @click="form.rating = i"
              >★</span>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">标签（用逗号分隔）</label>
            <input v-model="form.tags" type="text" class="form-control" placeholder="例如：文学, 小说, 必读书目" />
          </div>
          <div class="form-group">
            <label class="form-label">封面图片</label>
            <div class="cover-upload">
              <div v-if="form.cover" class="cover-preview">
                <img :src="form.cover" alt="封面预览" />
                <button type="button" class="btn btn-sm btn-secondary" @click="form.cover = ''">移除封面</button>
              </div>
              <button type="button" class="btn btn-secondary" @click="selectCover">选择图片</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">笔记</label>
            <textarea v-model="form.notes" class="form-control" rows="4" placeholder="读书笔记、感想..."></textarea>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">取消</button>
        <button class="btn btn-primary" @click="handleSubmit">{{ book ? '保存' : '添加' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Book } from '@shared/types'

const props = defineProps<{
  book: Book | null
}>()

const emit = defineEmits<{
  close: []
  save: [data: any]
}>()

const defaultForm = () => ({
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  price: 0,
  purchaseDate: new Date().toISOString().slice(0, 10),
  readingStatus: 'unread' as const,
  rating: 0,
  tags: '',
  cover: '',
  notes: ''
})

const form = reactive(defaultForm())

watch(() => props.book, (b) => {
  if (b) {
    Object.assign(form, {
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      isbn: b.isbn,
      price: b.price,
      purchaseDate: b.purchaseDate,
      readingStatus: b.readingStatus,
      rating: b.rating,
      tags: b.tags,
      cover: b.cover,
      notes: b.notes
    })
  } else {
    Object.assign(form, defaultForm())
  }
}, { immediate: true })

async function selectCover() {
  const filePath = await window.api.dialog.openFile([
    { name: '图片文件', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] }
  ])
  if (filePath) {
    const base64 = await window.api.file.readAsBase64(filePath)
    if (base64) {
      form.cover = base64
    }
  }
}

function handleSubmit() {
  if (!form.title.trim()) {
    alert('请输入书名')
    return
  }
  emit('save', { ...form })
}
</script>

<style scoped>
.cover-upload {
  display: flex;
  align-items: center;
  gap: 16px;
}

.cover-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.cover-preview img {
  width: 100px;
  height: 140px;
  object-fit: cover;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}
</style>
