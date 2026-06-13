<template>
  <div class="view-container">
    <header class="view-header">
      <h1>⭐ 愿望单</h1>
      <div class="header-actions">
        <div class="tabs">
          <button
            class="tab"
            :class="{ active: activeTab === 'wish' }"
            @click="activeTab = 'wish'"
          >待购买 ({{ wishCount }})</button>
          <button
            class="tab"
            :class="{ active: activeTab === 'purchased' }"
            @click="activeTab = 'purchased'"
          >已购入 ({{ purchasedCount }})</button>
        </div>
        <button class="btn btn-primary" @click="openModal()">
          <span>+</span> 添加愿望
        </button>
      </div>
    </header>

    <div v-if="activeTab === 'wish'" class="budget-summary card">
      <div class="budget-info">
        <div class="budget-item">
          <span class="budget-label">总预算</span>
          <div class="budget-input">
            <span>¥</span>
            <input v-model.number="totalBudget" type="number" min="0" @change="saveBudget" />
          </div>
        </div>
        <div class="budget-item">
          <span class="budget-label">预计花费</span>
          <span class="budget-value">¥{{ estimatedTotal.toFixed(2) }}</span>
        </div>
        <div class="budget-item">
          <span class="budget-label">剩余预算</span>
          <span class="budget-value" :class="remaining < 0 ? 'over' : ''">
            ¥{{ remaining.toFixed(2) }}
          </span>
        </div>
      </div>
      <div class="budget-bar">
        <div
          class="budget-fill"
          :class="{ over: remaining < 0 }"
          :style="{ width: Math.min(budgetPercent, 100) + '%' }"
        ></div>
      </div>
    </div>

    <div v-if="displayItems.length === 0" class="empty-state">
      <div class="empty-state-icon">{{ activeTab === 'wish' ? '📝' : '✅' }}</div>
      <p class="empty-state-text">
        {{ activeTab === 'wish' ? '愿望单还是空的，添加一些想买的书吧' : '还没有购买的书籍' }}
      </p>
    </div>

    <div v-else class="wish-list">
      <div
        v-for="item in displayItems"
        :key="item.id"
        class="wish-card card"
      >
        <div class="wish-header">
          <span class="badge" :class="'badge-' + item.priority">
            {{ priorityText[item.priority] }}
          </span>
          <div class="wish-actions">
            <button
              v-if="!item.purchased"
              class="btn btn-sm btn-primary"
              @click="markPurchased(item)"
            >标记已购</button>
            <button class="btn btn-sm btn-secondary" @click="openModal(item)">编辑</button>
            <button class="btn btn-sm btn-danger" @click="handleDelete(item.id)">删除</button>
          </div>
        </div>
        <h3 class="wish-title">{{ item.title }}</h3>
        <div class="wish-meta">
          <span v-if="item.author" class="meta-item">👤 {{ item.author }}</span>
          <span v-if="item.publisher" class="meta-item">🏢 {{ item.publisher }}</span>
          <span class="meta-item">💰 预估 ¥{{ item.estimatedPrice.toFixed(2) }}</span>
          <span v-if="item.budget > 0" class="meta-item">📋 预算 ¥{{ item.budget.toFixed(2) }}</span>
          <span class="meta-item">📅 {{ item.addedDate?.slice(0, 10) }}</span>
        </div>
        <p v-if="item.notes" class="wish-notes">{{ item.notes }}</p>
      </div>
    </div>

    <WishModal
      v-if="showModal"
      :item="editingItem"
      @close="closeModal"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import type { WishItem } from '@shared/types'
import WishModal from '../components/WishModal.vue'

const items = ref<WishItem[]>([])
const activeTab = ref<'wish' | 'purchased'>('wish')
const showModal = ref(false)
const editingItem = ref<WishItem | null>(null)
const totalBudget = ref(0)

const priorityText: Record<string, string> = {
  high: '高优先级',
  medium: '中优先级',
  low: '低优先级'
}

const wishCount = computed(() => items.value.filter(i => !i.purchased).length)
const purchasedCount = computed(() => items.value.filter(i => i.purchased).length)

const displayItems = computed(() => {
  return items.value.filter(i =>
    activeTab.value === 'wish' ? !i.purchased : i.purchased
  )
})

const estimatedTotal = computed(() => {
  return items.value
    .filter(i => !i.purchased)
    .reduce((sum, i) => sum + (i.estimatedPrice || 0), 0)
})

const remaining = computed(() => totalBudget.value - estimatedTotal.value)
const budgetPercent = computed(() => {
  if (totalBudget.value <= 0) return 0
  return (estimatedTotal.value / totalBudget.value) * 100
})

function saveBudget() {
  localStorage.setItem('wishlist_budget', String(totalBudget.value))
}

function loadBudget() {
  const saved = localStorage.getItem('wishlist_budget')
  if (saved) totalBudget.value = parseFloat(saved) || 0
}

async function loadData() {
  items.value = await window.api.wishes.list()
}

function openModal(item?: WishItem) {
  editingItem.value = item || null
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingItem.value = null
}

async function handleSave(data: any) {
  if (editingItem.value) {
    await window.api.wishes.update(editingItem.value.id, data)
  } else {
    await window.api.wishes.create(data)
  }
  closeModal()
  await loadData()
}

async function handleDelete(id: number) {
  if (!confirm('确定要删除这个愿望吗？')) return
  await window.api.wishes.delete(id)
  await loadData()
}

async function markPurchased(item: WishItem) {
  await window.api.wishes.update(item.id, { purchased: true })
  await loadData()
}

onMounted(() => {
  loadBudget()
  loadData()
})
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
  gap: 16px;
  align-items: center;
}

.tabs {
  display: flex;
  background: var(--bg-white);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
}

.tab {
  padding: 8px 16px;
  background: transparent;
  color: var(--text-light);
  font-weight: 500;
  font-size: 13px;
}

.tab.active {
  background: var(--primary);
  color: white;
}

.budget-summary {
  margin-bottom: 20px;
}

.budget-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 20px;
}

.budget-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.budget-label {
  font-size: 13px;
  color: var(--text-light);
}

.budget-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--text);
}

.budget-value.over {
  color: var(--warning);
}

.budget-input {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 20px;
  font-weight: 600;
}

.budget-input input {
  width: 120px;
  font-size: 20px;
  font-weight: 600;
  padding: 4px 8px;
}

.budget-bar {
  height: 8px;
  background: var(--border);
  border-radius: 4px;
  overflow: hidden;
}

.budget-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), var(--primary));
  transition: width 0.3s;
  border-radius: 4px;
}

.budget-fill.over {
  background: var(--warning);
}

.wish-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wish-card {
  transition: all 0.2s;
}

.wish-card:hover {
  box-shadow: var(--shadow-hover);
}

.wish-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.wish-actions {
  display: flex;
  gap: 8px;
}

.wish-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 8px;
}

.wish-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  color: var(--text-light);
  font-size: 13px;
  margin-bottom: 8px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.wish-notes {
  color: var(--text-light);
  font-size: 13px;
  background: var(--bg);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  margin-top: 8px;
}
</style>
