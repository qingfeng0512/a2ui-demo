<template>
  <div class="a2ui-renderer">
    <!-- 状态指示器 -->
    <div v-if="status" class="a2ui-status">
      <div v-if="status.status === 'thinking'" class="status-thinking">
        <span class="thinking-icon">🤔</span>
        <span>{{ status.message || '正在思考...' }}</span>
      </div>
      <div v-if="status.status === 'loading'" class="status-loading">
        <span class="loading-spinner"></span>
        <span>{{ status.message || '加载中...' }}</span>
      </div>
      <div v-if="status.status === 'error'" class="status-error">
        <span class="error-icon">❌</span>
        <span>{{ status.message }}</span>
      </div>
    </div>

    <!-- 流式文本输出 -->
    <div v-if="streamText" class="a2ui-stream-text">
      <div class="stream-content">{{ streamText }}</div>
      <span class="stream-cursor">▊</span>
    </div>

    <!-- A2UI Surface 渲染 -->
    <div v-if="surface" class="a2ui-surface">
      <!-- 渲染所有组件 -->
      <A2UIComponent 
        v-for="component in surface.components"
        :key="component.id"
        :component="component"
        @action="handleAction"
      />
    </div>

    <!-- 文本说明 -->
    <div v-if="text" class="a2ui-response-text">
      <p>{{ text }}</p>
    </div>

    <!-- 错误处理 -->
    <div v-if="error" class="a2ui-error">
      <h3>错误</h3>
      <p>{{ error.message }}</p>
      <pre v-if="error.details">{{ JSON.stringify(error.details, null, 2) }}</pre>
    </div>

    <!-- 无内容提示 -->
    <div v-if="!surface && !status && !streamText && !error" class="a2ui-empty">
      <p>等待 A2UI 响应...</p>
    </div>
  </div>
</template>

<script>
import A2UIComponent from './A2UIComponent.vue'

export default {
  name: 'A2UIRenderer',
  components: {
    A2UIComponent
  },
  props: {
    // A2UI 消息对象
    message: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      surface: null,
      text: null,
      status: null,
      streamText: '',
      error: null
    }
  },
  methods: {
    /**
     * 处理 A2UI 消息
     */
    processMessage(msg) {
      if (!msg) return

      // 清除之前的内容
      this.error = null

      // 处理状态更新
      if (msg.status) {
        this.status = msg.status
        if (msg.status.status === 'complete') {
          this.status = null
        }
        return
      }

      // 处理错误消息
      if (msg.error) {
        this.error = msg.error
        this.status = null
        return
      }

      // 处理流式文本增量
      if (msg.streamDelta) {
        this.streamText += msg.streamDelta.text
        return
      }

      // 处理 Surface（主要 UI 内容）
      if (msg.surface) {
        this.surface = msg.surface
        this.status = null
        
        // 如果流式文本已完成，清除它
        if (msg.isComplete) {
          this.streamText = ''
        }
      }

      // 处理文本说明
      if (msg.text) {
        this.text = msg.text
      }
    },

    /**
     * 处理用户交互
     */
    handleAction(action) {
      console.log('User action:', action)
      this.$emit('action', action)
    },

    /**
     * 清空渲染器
     */
    clear() {
      this.surface = null
      this.text = null
      this.status = null
      this.streamText = ''
      this.error = null
    }
  },
  watch: {
    message: {
      handler(newMsg) {
        if (newMsg) {
          this.processMessage(newMsg)
        }
      },
      immediate: true,
      deep: true
    }
  }
}
</script>

<style scoped>
.a2ui-renderer {
  width: 100%;
  min-height: 200px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

/* 状态指示器 */
.a2ui-status {
  padding: 12px;
  background: white;
  border-radius: 4px;
  margin-bottom: 16px;
}

.status-thinking,
.status-loading,
.status-error {
  display: flex;
  align-items: center;
  gap: 12px;
}

.thinking-icon,
.error-icon {
  font-size: 20px;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e0e0e0;
  border-top-color: #4CAF50;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.status-error {
  color: #f44336;
  background: #ffebee;
}

/* 流式文本 */
.a2ui-stream-text {
  padding: 12px;
  background: white;
  border-radius: 4px;
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 1.6;
}

.stream-cursor {
  color: #4CAF50;
  animation: blink 0.8s infinite;
}

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

/* Surface */
.a2ui-surface {
  background: white;
  padding: 20px;
  border-radius: 8px;
}

/* 响应文本 */
.a2ui-response-text {
  padding: 12px;
  background: white;
  border-radius: 4px;
  margin-top: 16px;
  border-left: 3px solid #4CAF50;
}

/* 错误显示 */
.a2ui-error {
  background: #ffebee;
  border: 1px solid #f44336;
  padding: 16px;
  border-radius: 8px;
}

.a2ui-error h3 {
  margin: 0 0 8px 0;
  color: #f44336;
}

.a2ui-error pre {
  background: white;
  padding: 8px;
  border-radius: 4px;
  overflow-x: auto;
}

/* 空状态 */
.a2ui-empty {
  text-align: center;
  color: #999;
  padding: 40px 0;
}

.a2ui-empty p {
  margin: 0;
}
</style>