<template>
  <!-- 文本组件 -->
  <div v-if="component.type === 'text'" :class="['a2ui-text', variantClass, colorClass]">
    {{ component.properties.content }}
  </div>

  <!-- 卡片组件 -->
  <div v-else-if="component.type === 'card'" class="a2ui-card">
    <div v-if="component.properties.image" class="a2ui-card-image">
      <img :src="component.properties.image" :alt="component.properties.title" @error="handleImageError" />
    </div>
    <div class="a2ui-card-body">
      <h3 class="a2ui-card-title">{{ component.properties.title }}</h3>
      <p v-if="component.properties.subtitle" class="a2ui-card-subtitle">
        {{ component.properties.subtitle }}
      </p>
      <p v-if="component.properties.content" class="a2ui-card-content">
        {{ component.properties.content }}
      </p>
      <div v-if="component.actions && component.actions.length > 0" class="a2ui-card-actions">
        <button 
          v-for="action in component.actions" 
          :key="action.label"
          @click="handleAction(action)"
          :class="['a2ui-button', action.variant || 'secondary']"
        >
          {{ action.label }}
        </button>
      </div>
    </div>
  </div>

  <!-- 列表组件 -->
  <div v-else-if="component.type === 'list'" class="a2ui-list">
    <h2 v-if="component.properties.title" class="a2ui-list-title">
      {{ component.properties.title }}
    </h2>
    <div :class="['a2ui-list-items', component.properties.layout]">
      <A2UIComponent 
        v-for="item in component.items" 
        :key="item.id"
        :component="item"
        @action="handleAction"
      />
    </div>
    <div v-if="component.items.length === 0" class="a2ui-list-empty">
      {{ component.properties.emptyMessage || '暂无数据' }}
    </div>
  </div>

  <!-- 表单组件 -->
  <form v-else-if="component.type === 'form'" class="a2ui-form" @submit.prevent="handleSubmit">
    <h2 v-if="component.properties.title" class="a2ui-form-title">
      {{ component.properties.title }}
    </h2>
    <div class="a2ui-form-fields">
      <div v-for="field in component.fields" :key="field.id" class="a2ui-form-field">
        <label class="a2ui-form-label">
          {{ field.label }}
          <span v-if="field.required" class="a2ui-form-required">*</span>
        </label>
        
        <!-- 文本输入 -->
        <input 
          v-if="field.type === 'text' || field.type === 'email' || field.type === 'password'"
          :type="field.type"
          :name="field.name"
          :placeholder="field.placeholder"
          :required="field.required"
          v-model="formData[field.name]"
          class="a2ui-input"
        />
        
        <!-- 数字输入 -->
        <input 
          v-else-if="field.type === 'number'"
          type="number"
          :name="field.name"
          :placeholder="field.placeholder"
          :required="field.required"
          v-model.number="formData[field.name]"
          class="a2ui-input"
        />
        
        <!-- 日期输入 -->
        <input 
          v-else-if="field.type === 'date'"
          type="date"
          :name="field.name"
          :required="field.required"
          v-model="formData[field.name]"
          class="a2ui-input"
        />
        
        <!-- 下拉选择 -->
        <select 
          v-else-if="field.type === 'select'"
          :name="field.name"
          :required="field.required"
          v-model="formData[field.name]"
          class="a2ui-select"
        >
          <option value="">请选择</option>
          <option v-for="opt in field.options" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
        
        <!-- 多行文本 -->
        <textarea 
          v-else-if="field.type === 'textarea'"
          :name="field.name"
          :placeholder="field.placeholder"
          :required="field.required"
          v-model="formData[field.name]"
          class="a2ui-textarea"
          rows="3"
        ></textarea>
        
        <!-- 复选框 -->
        <div v-else-if="field.type === 'checkbox'" class="a2ui-checkbox-wrapper">
          <input 
            type="checkbox"
            :name="field.name"
            :id="field.id"
            v-model="formData[field.name]"
            class="a2ui-checkbox"
          />
          <label :for="field.id">{{ field.placeholder }}</label>
        </div>
      </div>
    </div>
    
    <!-- 提交按钮 -->
    <div v-if="component.actions" class="a2ui-form-actions">
      <button 
        v-for="action in component.actions"
        :key="action.label"
        type="submit"
        :class="['a2ui-button', 'primary']"
      >
        {{ action.label }}
      </button>
    </div>
  </form>

  <!-- 按钮组件 -->
  <button 
    v-else-if="component.type === 'button'"
    @click="handleAction(component.action)"
    :class="['a2ui-button', component.properties.variant || 'primary', component.properties.size || 'medium']"
    :disabled="component.properties.disabled"
  >
    {{ component.properties.label }}
  </button>

  <!-- 容器组件 -->
  <div 
    v-else-if="component.type === 'container'"
    :class="['a2ui-container', component.properties.layout]"
  >
    <A2UIComponent 
      v-for="child in component.children"
      :key="child.id"
      :component="child"
      @action="handleAction"
    />
  </div>

  <!-- 图片组件 -->
  <div v-else-if="component.type === 'image'" class="a2ui-image">
    <img 
      :src="component.properties.src"
      :alt="component.properties.alt"
      @error="handleImageError"
      :style="{
        width: component.properties.width,
        height: component.properties.height,
        objectFit: component.properties.fit
      }"
    />
  </div>

  <!-- 分割线组件 -->
  <hr v-else-if="component.type === 'divider'" class="a2ui-divider" />

  <!-- 表格组件 -->
  <div v-else-if="component.type === 'table'" class="a2ui-table-wrapper">
    <h3 v-if="component.properties.title" class="a2ui-table-title">{{ component.properties.title }}</h3>
    <div class="a2ui-table-container">
      <table class="a2ui-table">
        <thead>
          <tr>
            <th 
              v-for="col in component.columns" 
              :key="col.key"
              :class="{ sortable: col.sortable }"
              @click="col.sortable && handleSort(col.key)"
            >
              {{ col.label }}
              <span v-if="col.sortable" class="sort-icon">{{ sortKey === col.key ? (sortAsc ? '↑' : '↓') : '↕' }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in sortedData" :key="idx" :class="{ 'row-hover': component.properties.hoverable }">
            <td v-for="col in component.columns" :key="col.key">
              <span v-if="col.type === 'badge'" :class="['badge', col.badgeStyle?.(row)]">{{ col.render?.(row) || row[col.key] }}</span>
              <span v-else-if="col.type === 'action'">
                <button v-for="action in col.actions" :key="action.label" @click="handleRowAction(action, row)" class="action-btn">{{ action.label }}</button>
              </span>
              <span v-else>{{ col.render?.(row) || row[col.key] }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="component.properties.pagination" class="a2ui-table-pagination">
      <button @click="currentPage--" :disabled="currentPage <= 1">上一页</button>
      <span>第 {{ currentPage }} / {{ totalPages }} 页</span>
      <button @click="currentPage++" :disabled="currentPage >= totalPages">下一页</button>
    </div>
  </div>

  <!-- 步骤条组件 -->
  <div v-else-if="component.type === 'steps'" class="a2ui-steps">
    <h3 v-if="component.properties.title" class="a2ui-steps-title">{{ component.properties.title }}</h3>
    <div :class="['a2ui-steps-container', component.properties.direction || 'horizontal']">
      <div 
        v-for="(step, index) in component.steps" 
        :key="step.id || index"
        :class="['a2ui-step', { active: currentStep === index, completed: index < currentStep }]"
      >
        <div class="step-indicator">
          <span v-if="index < currentStep" class="step-check">✓</span>
          <span v-else class="step-number">{{ index + 1 }}</span>
        </div>
        <div class="step-content">
          <div class="step-title">{{ step.title }}</div>
          <div v-if="step.description" class="step-description">{{ step.description }}</div>
        </div>
      </div>
    </div>
    <div v-if="component.properties.showActions" class="a2ui-steps-actions">
      <button @click="currentStep--" :disabled="currentStep <= 0" class="a2ui-button secondary">上一步</button>
      <button @click="currentStep++" :disabled="currentStep >= component.steps.length - 1" class="a2ui-button primary">下一步</button>
    </div>
  </div>

  <!-- 标签页组件 -->
  <div v-else-if="component.type === 'tabs'" class="a2ui-tabs">
    <div class="a2ui-tabs-header">
      <div 
        v-for="(tab, index) in component.tabs" 
        :key="tab.id || index"
        :class="['a2ui-tab', { active: activeTab === index }]"
        @click="activeTab = index"
      >
        {{ tab.label }}
      </div>
    </div>
    <div class="a2ui-tabs-content">
      <div v-if="component.tabs[activeTab]" class="a2ui-tab-panel">
        <A2UIComponent 
          v-for="child in component.tabs[activeTab].children" 
          :key="child.id"
          :component="child"
          @action="handleAction"
        />
      </div>
    </div>
  </div>

  <!-- 对话框组件 -->
  <div v-else-if="component.type === 'modal'" class="a2ui-modal-overlay" @click.self="handleModalClose">
    <div class="a2ui-modal">
      <div class="a2ui-modal-header">
        <h3 class="a2ui-modal-title">{{ component.properties.title }}</h3>
        <button v-if="component.properties.closable" @click="handleModalClose" class="modal-close">✕</button>
      </div>
      <div class="a2ui-modal-body">
        <A2UIComponent 
          v-for="child in component.children" 
          :key="child.id"
          :component="child"
          @action="handleAction"
        />
      </div>
      <div v-if="component.actions" class="a2ui-modal-footer">
        <button 
          v-for="action in component.actions" 
          :key="action.label"
          @click="handleAction(action)"
          :class="['a2ui-button', action.variant || 'secondary']"
        >
          {{ action.label }}
        </button>
      </div>
    </div>
  </div>

  <!-- 未支持的组件类型 -->
  <div v-else class="a2ui-unsupported">
    <p>Unsupported component type: {{ component.type }}</p>
    <pre>{{ JSON.stringify(component, null, 2) }}</pre>
  </div>
</template>

<script>
export default {
  name: 'A2UIComponent',
  props: {
    component: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      formData: {},
      sortKey: '',
      sortAsc: true,
      currentPage: 1,
      currentStep: 0,
      activeTab: 0,
      modalVisible: true
    }
  },
  computed: {
    variantClass() {
      const variants = {
        heading: 'text-heading',
        title: 'text-title',
        body: 'text-body',
        caption: 'text-caption'
      }
      return variants[this.component.properties.variant] || 'text-body'
    },
    colorClass() {
      return `text-${this.component.properties.color || 'primary'}`
    },
    sortedData() {
      if (this.component.type !== 'table' || !this.sortKey) {
        return this.component.data || []
      }
      const data = [...(this.component.data || [])]
      data.sort((a, b) => {
        const aVal = a[this.sortKey]
        const bVal = b[this.sortKey]
        if (typeof aVal === 'string') return this.sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
        return this.sortAsc ? aVal - bVal : bVal - aVal
      })
      return data
    },
    totalPages() {
      const pageSize = this.component.properties.pageSize || 10
      return Math.ceil((this.component.data || []).length / pageSize)
    }
  },
  methods: {
    handleAction(action) {
      if (action) {
        this.$emit('action', action)
      }
    },
    handleSubmit() {
      // 触发提交事件
      const submitAction = this.component.actions?.find(a => a.type === 'submit')
      if (submitAction) {
        this.$emit('action', {
          ...submitAction.action,
          data: this.formData
        })
      }
    },
    handleImageError(event) {
      // 图片加载失败时，显示 SVG 占位图
      const img = event.target
      const title = this.component.properties?.title || '图片'
      const colors = ['#4285F4', '#DB4437', '#F4B400', '#0F9D58']
      const randomColor = colors[Math.floor(Math.random() * colors.length)]
      
      // 创建 SVG 占位图
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180" viewBox="0 0 300 180">
        <rect fill="${randomColor}" width="300" height="180" opacity="0.1"/>
        <rect fill="${randomColor}" x="10" y="10" width="280" height="160" rx="8" opacity="0.2"/>
        <text x="150" y="90" text-anchor="middle" fill="${randomColor}" font-size="16" font-weight="bold">${title}</text>
        <text x="150" y="115" text-anchor="middle" fill="#666" font-size="12">暂无图片</text>
      </svg>`
      
      img.src = 'data:image/svg+xml;base64,' + btoa(svg)
    },
    handleSort(key) {
      if (this.sortKey === key) {
        this.sortAsc = !this.sortAsc
      } else {
        this.sortKey = key
        this.sortAsc = true
      }
    },
    handleRowAction(action, row) {
      this.$emit('action', { ...action, data: row })
    },
    handleModalClose() {
      if (this.component.properties.closable) {
        this.$emit('action', { type: 'modal-close', data: this.component.properties })
      }
    }
  },
  mounted() {
    // 初始化表单数据
    if (this.component.type === 'form') {
      this.component.fields?.forEach(field => {
        this.formData[field.name] = field.defaultValue || ''
      })
    }
  }
}
</script>

<style scoped>
/* 文本组件 */
.a2ui-text {
  margin: 8px 0;
}

.text-heading {
  font-size: 24px;
  font-weight: 700;
  margin: 16px 0;
}

.text-title {
  font-size: 18px;
  font-weight: 600;
  margin: 12px 0;
}

.text-body {
  font-size: 14px;
  font-weight: 400;
  margin: 8px 0;
}

.text-caption {
  font-size: 12px;
  font-weight: 300;
  color: #666;
}

.text-primary {
  color: #333;
}

.text-secondary {
  color: #666;
}

.text-error {
  color: #f44336;
}

/* 卡片组件 */
.a2ui-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.a2ui-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.a2ui-card-image {
  width: 100%;
  height: 180px;
  overflow: hidden;
}

.a2ui-card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.a2ui-card-body {
  padding: 16px;
}

.a2ui-card-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.a2ui-card-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0 0 12px 0;
}

.a2ui-card-content {
  font-size: 14px;
  color: #333;
  margin: 0;
}

.a2ui-card-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

/* 列表组件 */
.a2ui-list {
  margin: 16px 0;
}

.a2ui-list-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.a2ui-list-items {
  display: flex;
  gap: 16px;
}

.a2ui-list-items.vertical {
  flex-direction: column;
}

.a2ui-list-items.horizontal {
  flex-direction: row;
}

.a2ui-list-items.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.a2ui-list-empty {
  text-align: center;
  color: #999;
  padding: 40px 0;
}

/* 表单组件 */
.a2ui-form {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.a2ui-form-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 20px 0;
}

.a2ui-form-fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.a2ui-form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.a2ui-form-label {
  font-size: 14px;
  font-weight: 500;
}

.a2ui-form-required {
  color: #f44336;
  margin-left: 4px;
}

.a2ui-input,
.a2ui-select,
.a2ui-textarea {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.a2ui-input:focus,
.a2ui-select:focus,
.a2ui-textarea:focus {
  outline: none;
  border-color: #4CAF50;
}

.a2ui-checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.a2ui-checkbox {
  width: 18px;
  height: 18px;
}

.a2ui-form-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
}

/* 按钮组件 */
.a2ui-button {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.1s;
}

.a2ui-button:hover {
  transform: translateY(-1px);
}

.a2ui-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.a2ui-button.primary {
  background: #4CAF50;
  color: white;
}

.a2ui-button.primary:hover {
  background: #45a049;
}

.a2ui-button.secondary {
  background: #f5f5f5;
  color: #333;
}

.a2ui-button.secondary:hover {
  background: #e0e0e0;
}

.a2ui-button.outline {
  background: transparent;
  border: 1px solid #4CAF50;
  color: #4CAF50;
}

.a2ui-button.outline:hover {
  background: #f1f8f4;
}

.a2ui-button.ghost {
  background: transparent;
  color: #666;
}

.a2ui-button.ghost:hover {
  background: #f5f5f5;
}

.a2ui-button.small {
  padding: 6px 12px;
  font-size: 12px;
}

.a2ui-button.medium {
  padding: 10px 20px;
  font-size: 14px;
}

.a2ui-button.large {
  padding: 14px 28px;
  font-size: 16px;
}

/* 容器组件 */
.a2ui-container {
  display: flex;
  gap: 16px;
  padding: 16px;
}

.a2ui-container.vertical {
  flex-direction: column;
}

.a2ui-container.horizontal {
  flex-direction: row;
}

.a2ui-container.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
}

/* 图片组件 */
.a2ui-image {
  margin: 8px 0;
}

.a2ui-image img {
  display: block;
  max-width: 100%;
  border-radius: 4px;
}

/* 分割线 */
.a2ui-divider {
  border: none;
  height: 1px;
  background: #e0e0e0;
  margin: 16px 0;
}

/* 表格组件 */
.a2ui-table-wrapper {
  margin: 16px 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.a2ui-table-title {
  font-size: 18px;
  font-weight: 600;
  padding: 16px;
  margin: 0;
  border-bottom: 1px solid #e0e0e0;
}

.a2ui-table-container {
  overflow-x: auto;
}

.a2ui-table {
  width: 100%;
  border-collapse: collapse;
}

.a2ui-table th {
  background: #f5f5f5;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  font-size: 13px;
  color: #666;
  border-bottom: 2px solid #e0e0e0;
  cursor: default;
  white-space: nowrap;
}

.a2ui-table th.sortable {
  cursor: pointer;
  user-select: none;
}

.a2ui-table th.sortable:hover {
  background: #eeeeee;
}

.sort-icon {
  margin-left: 4px;
  color: #999;
}

.a2ui-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}

.a2ui-table tr.row-hover:hover {
  background: #f8f9fa;
}

.badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.badge.success {
  background: #e8f5e9;
  color: #2e7d32;
}

.badge.warning {
  background: #fff3e0;
  color: #e65100;
}

.badge.error {
  background: #ffebee;
  color: #c62828;
}

.badge.info {
  background: #e3f2fd;
  color: #1565c0;
}

.action-btn {
  padding: 4px 8px;
  margin-right: 4px;
  border: none;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.action-btn:hover {
  background: #e0e0e0;
}

.a2ui-table-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.a2ui-table-pagination button {
  padding: 8px 16px;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}

.a2ui-table-pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.a2ui-table-pagination button:not(:disabled):hover {
  background: #f5f5f5;
}

/* 步骤条组件 */
.a2ui-steps {
  margin: 16px 0;
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.a2ui-steps-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 24px 0;
}

.a2ui-steps-container {
  display: flex;
  gap: 0;
}

.a2ui-steps-container.horizontal {
  flex-direction: row;
}

.a2ui-steps-container.vertical {
  flex-direction: column;
  gap: 16px;
}

.a2ui-step {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1;
  position: relative;
}

.a2ui-steps-container.horizontal .a2ui-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 20px;
  left: 50%;
  width: 100%;
  height: 2px;
  background: #e0e0e0;
  z-index: 0;
}

.step-indicator {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #f5f5f5;
  border: 2px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  position: relative;
  z-index: 1;
  transition: all 0.3s ease;
}

.a2ui-step.active .step-indicator {
  background: #4CAF50;
  border-color: #4CAF50;
  color: white;
}

.a2ui-step.completed .step-indicator {
  background: #4CAF50;
  border-color: #4CAF50;
  color: white;
}

.step-check {
  font-size: 18px;
}

.step-content {
  flex: 1;
}

.step-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 4px;
}

.step-description {
  font-size: 12px;
  color: #666;
}

.a2ui-steps-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  justify-content: flex-end;
}

/* 标签页组件 */
.a2ui-tabs {
  margin: 16px 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.a2ui-tabs-header {
  display: flex;
  border-bottom: 2px solid #e0e0e0;
  background: #f5f5f5;
}

.a2ui-tab {
  padding: 12px 24px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: all 0.2s ease;
  user-select: none;
}

.a2ui-tab:hover {
  background: #eeeeee;
}

.a2ui-tab.active {
  color: #4CAF50;
  border-bottom-color: #4CAF50;
  background: white;
  font-weight: 600;
}

.a2ui-tabs-content {
  padding: 24px;
}

.a2ui-tab-panel {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 对话框组件 */
.a2ui-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeInOverlay 0.2s ease;
}

@keyframes fadeInOverlay {
  from { opacity: 0; }
  to { opacity: 1; }
}

.a2ui-modal {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.a2ui-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.a2ui-modal-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 18px;
  color: #666;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close:hover {
  background: #f5f5f5;
}

.a2ui-modal-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.a2ui-modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
}

/* 未支持的组件 */
.a2ui-unsupported {
  background: #fff3cd;
  border: 1px solid #ffc107;
  padding: 12px;
  border-radius: 4px;
  margin: 8px 0;
}

.a2ui-unsupported pre {
  background: #f8f9fa;
  padding: 8px;
  border-radius: 4px;
  overflow-x: auto;
}
</style>