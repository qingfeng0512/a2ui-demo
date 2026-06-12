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
      formData: {}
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