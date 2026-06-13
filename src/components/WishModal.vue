<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ item ? '编辑愿望' : '添加愿望' }}</h3>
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
              <label class="form-label">预估价格 (元)</label>
              <input v-model.number="form.estimatedPrice" type="number" step="0.01" min="0" class="form-control" />
            </div>
            <div class="form-group">
              <label class="form-label">单本预算 (元)</label>
              <input v-model.number="form.budget" type="number" step="0.01" min="0" class="form-control" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">优先级</label>
            <select v-model="form.priority" class="form-control">
              <option value="high">高 - 非常想买</option>
              <option value="medium">中 - 有机会就买</option>
              <option value="low">低 - 以后再说</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">添加日期</label>
            <input v-model="form.addedDate" type="date" class="form-control" />
          </div>
          <div class="form-group" v-if="item">
            <label class="form-check">
              <input v-model="form.purchased" type="checkbox" />
              <span>已购买</span>
            </label>
          </div>
          <div class="form-group">
            <label class="form-label">备注</label>
            <textarea v-model="form.notes" class="form-control" rows="3" placeholder="购买理由、种草来源..."></textarea>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">取消</button>
        <button class="btn btn-primary" @click="handleSubmit">{{ item ? '保存' : '添加' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { WishItem } from '@shared/types'

const props = defineProps<{
  item: WishItem | null
}>()

const emit = defineEmits<{
  close: []
  save: [data: any]
}>()

const defaultForm = () => ({
  title: '',
  author: '',
  publisher: '',
  estimatedPrice: 0,
  priority: 'medium' as 'low' | 'medium' | 'high',
  budget: 0,
  notes: '',
  addedDate: new Date().toISOString().slice(0, 10),
  purchased: false
})

const form = reactive(defaultForm())

watch(() => props.item, (it) => {
  if (it) {
    Object.assign(form, {
      title: it.title,
      author: it.author,
      publisher: it.publisher,
      estimatedPrice: it.estimatedPrice,
      priority: it.priority,
      budget: it.budget,
      notes: it.notes,
      addedDate: it.addedDate?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      purchased: it.purchased
    })
  } else {
    Object.assign(form, defaultForm())
  }
}, { immediate: true })

function handleSubmit() {
  if (!form.title.trim()) {
    alert('请输入书名')
    return
  }
  emit('save', { ...form })
}
</script>

<style scoped>
.form-check {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: normal;
}

.form-check input[type="checkbox"] {
  width: auto;
  padding: 0;
}
</style>
