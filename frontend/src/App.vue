<template>
  <div id="app">
    <!-- 头部 -->
    <header class="app-header hero">
      <div class="header-content">
        <div class="header-title">
          <h1><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 32px; height: 32px; vertical-align: middle; margin-right: 8px;"><path d="M12 2a2 2 0 012 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 017 7h1a1 1 0 011 1v3a1 1 0 01-1 1h-1v1a2 2 0 01-2 2H5a2 2 0 01-2-2v-1H2a1 1 0 01-1-1v-3a1 1 0 011-1h1a7 7 0 017-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 012-2zM7.5 13a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm9 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"/></svg>A2UI Demo</h1>
          <p class="subtitle hero-subtitle">学习 Google A2UI 协议：让 AI Agent 生成动态 UI</p>
        </div>
        <!-- 控制面板（集成到 header 中） -->
        <div class="header-controls">
          <select v-model="selectedModel" @change="onModelChange" class="model-select">
            <option value="">默认模型</option>
            <option v-for="model in models" :key="model.id" :value="model.id">
              {{ model.name }}
            </option>
          </select>
          <button @click="clearSession" class="btn-clear" title="清除会话">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 16px; height: 16px;"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          </button>
        </div>
      </div>
    </header>



    <!-- Tab 切换器 -->
    <div class="tab-bar">
      <div :class="['tab-item', { active: activeTab === 'demo' }]" @click="activeTab = 'demo'">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; margin-right: 6px;"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>
        Demo
      </div>
      <div :class="['tab-item', { active: activeTab === 'learning' }]" @click="activeTab = 'learning'">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; margin-right: 6px;"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
        Learning
      </div>
    </div>

    <!-- Demo Tab 内容 -->
    <div v-show="activeTab === 'demo'" class="tab-content">
      <!-- Demo 示例按钮 -->
      <div class="demo-buttons">
        <button @click="showDemoRestaurants" class="btn-demo" title="餐厅列表">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; margin-right: 8px;"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/></svg>
          餐厅列表
        </button>
        <button @click="showDemoForm" class="btn-demo" title="预订表单">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; margin-right: 8px;"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/></svg>
          预订表单
        </button>
        <button @click="testSimpleCard" class="btn-demo" title="简单卡片">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; margin-right: 8px;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="2" fill="none"/><line x1="7" y1="8" x2="17" y2="8" stroke="currentColor" stroke-width="2"/><line x1="7" y1="12" x2="14" y2="12" stroke="currentColor" stroke-width="2"/></svg>
          简单卡片
        </button>
        <button @click="testChat" class="btn-demo" title="智能对话">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; margin-right: 8px;"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>
          智能对话
        </button>
      </div>

      <!-- 主聊天区域 -->
      <div class="chat-container">
        <!-- 历史消息 -->
        <div class="messages">
          <div 
            v-for="msg in messages" 
            :key="msg.id"
            :class="['message', msg.role]"
          >
            <div class="message-header">
              <span class="role-badge">
                <svg v-if="msg.role === 'user'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 4px;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 4px;"><path d="M12 2a2 2 0 012 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 017 7h1a1 1 0 011 1v3a1 1 0 01-1 1h-1v1a2 2 0 01-2 2H5a2 2 0 01-2-2v-1H2a1 1 0 01-1-1v-3a1 1 0 011-1h1a7 7 0 017-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 012-2zM7.5 13a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm9 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"/></svg>
                {{ msg.role === 'user' ? '你' : 'AI Agent' }}
              </span>
              <span class="timestamp">{{ formatTime(msg.timestamp) }}</span>
            </div>
            
            <!-- 用户消息 -->
            <div v-if="msg.role === 'user'" class="message-content user-message">
              {{ msg.content }}
            </div>
            
            <!-- Agent 响应 -->
            <div v-else class="message-content agent-message">
              <A2UIRenderer 
                :message="msg.a2ui"
                @action="handleAction"
              />
            </div>
          </div>

          <!-- 空状态 -->
          <div v-if="messages.length === 0" class="empty-state">
            <p><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px; vertical-align: middle; margin-right: 8px;"><path d="M11.5 9C10.12 9 9 7.88 9 6.5S10.12 4 11.5 4 14 5.12 14 6.5 12.88 9 11.5 9zm0 2.5c2.5 0 5 1.25 5 3.75V17h-10v-2.75c0-2.5 2.5-3.75 5-3.75zm7-3.5a2 2 0 110-4 2 2 0 010 4zm1 8v-2.75c0-1.5-.75-2.75-1.88-3.56.5-.1.95-.19 1.38-.19 2.5 0 4 1.25 4 3.75V16h-3.5z"/></svg>欢迎体验 A2UI！</p>
            <p>你可以：</p>
            <ul>
              <li>点击上方演示按钮查看示例</li>
              <li>在下方输入框提问，如"附近有什么好吃的餐厅"</li>
              <li>查看 AI Agent 如何生成动态 UI</li>
            </ul>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="input-area">
          <input 
            v-model="userInput"
            @keyup.enter="sendMessage"
            placeholder="输入消息，如：附近有什么好吃的餐厅？"
            class="input-field"
            :disabled="isLoading"
          />
          <button 
            @click="sendMessage"
            :disabled="isLoading || !userInput"
            class="btn-send"
          >
            {{ isLoading ? '发送中...' : '发送' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Learning Tab 内容 -->
    <div v-show="activeTab === 'learning'" class="tab-content">
      <div class="learning-section">
        <h2><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 28px; height: 28px; vertical-align: middle; margin-right: 8px;"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>A2UI 学习要点</h2>
        
        <div class="learning-card">
          <h3>什么是 A2UI？</h3>
          <p>A2UI (Agent to UI) 是 Google 推出的协议，让 AI Agent 能够生成丰富的、交互式的用户界面，而不只是返回文本。</p>
          <p>Agent 返回 JSON 格式的 UI 描述，客户端使用原生组件渲染（Vue、React、Flutter 等）。</p>
        </div>

        <div class="learning-card">
          <h3>核心概念</h3>
          <ul>
            <li><strong>Surface</strong>：UI 容器（对话框、面板）</li>
            <li><strong>Component</strong>：UI 组件（卡片、表单、列表、按钮）</li>
            <li><strong>Action</strong>：用户交互（点击、提交）</li>
            <li><strong>Data</strong>：数据绑定</li>
          </ul>
        </div>

        <div class="learning-card">
          <h3>优势</h3>
          <ul>
            <li><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 8px; color: #4285F4;"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg><strong>安全性</strong>：声明式 JSON，不执行代码，避免 XSS</li>
            <li><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 8px; color: #DB4437;"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg><strong>跨平台</strong>：一次生成，处处渲染（Web、Mobile、Desktop）</li>
            <li><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 8px; color: #F4B400;"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg><strong>框架无关</strong>：支持 Vue、React、Angular、Flutter</li>
            <li><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 8px; color: #0F9D58;"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg><strong>渐进式渲染</strong>：UI 随 Agent 思考逐步出现</li>
            <li><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 8px; color: #4285F4;"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg><strong>LLM 友好</strong>：专为 AI 生成的 JSON 格式优化</li>
          </ul>
        </div>

        <div class="learning-card">
          <h3>工作流程</h3>
          <div class="workflow-steps">
            <div class="step">1️⃣ 用户发送消息给 Agent</div>
            <div class="step">2️⃣ Agent 调用 LLM 处理</div>
            <div class="step">3️⃣ Agent 生成 A2UI JSON</div>
            <div class="step">4️⃣ 客户端解析并渲染</div>
            <div class="step">5️⃣ 用户交互 → 发送回 Agent</div>
            <div class="step">6️⃣ Agent 更新 UI</div>
          </div>
        </div>

        <div class="learning-card">
          <h3>支持的组件类型</h3>
          <table>
            <thead>
              <tr>
                <th>类型</th>
                <th>用途</th>
                <th>示例</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>card</td><td>展示信息卡片</td><td>餐厅、产品、文章</td></tr>
              <tr><td>list</td><td>展示项目列表</td><td>搜索结果、列表数据</td></tr>
              <tr><td>form</td><td>收集用户输入</td><td>预订表单、反馈表单</td></tr>
              <tr><td>button</td><td>操作按钮</td><td>提交、查看详情</td></tr>
              <tr><td>text</td><td>文本展示</td><td>标题、段落</td></tr>
              <tr><td>image</td><td>图片展示</td><td>产品图片、封面</td></tr>
              <tr><td>container</td><td>布局容器</td><td>组合多个组件</td></tr>
              <tr><td>table</td><td>数据表格</td><td>排序、分页、行内操作</td></tr>
              <tr><td>steps</td><td>步骤条/向导</td><td>多步骤流程、引导</td></tr>
              <tr><td>tabs</td><td>标签页切换</td><td>分类展示、面板切换</td></tr>
              <tr><td>modal</td><td>模态对话框</td><td>确认操作、弹出表单</td></tr>
              <tr><td>divider</td><td>分隔线</td><td>内容分隔</td></tr>
            </tbody>
          </table>
        </div>

        <div class="learning-card">
          <h3>如何在日常 Web 中应用？</h3>
          <ol>
            <li>创建一个 AI Agent 服务（Node.js + LLM）</li>
            <li>设计 A2UI 响应模板（根据业务场景）</li>
            <li>在前端实现 A2UI 渲染器（如本 Demo）</li>
            <li>处理用户交互，发送操作回 Agent</li>
            <li>渐进式更新 UI，提供流畅体验</li>
          </ol>
        </div>
      </div>
    </div>

    <!-- 底部 -->
    <footer class="app-footer">
      <p>Powered by Bailian Qwen AI</p>
    </footer>
  </div>
</template>

<script>
import A2UIRenderer from './components/A2UIRenderer.vue'
import { 
  sendMessageStream, 
  getModels, 
  clearSession,
  getDemoRestaurants,
  getDemoForm
} from './utils/api'

export default {
  name: 'App',
  components: {
    A2UIRenderer
  },
  data() {
    return {
      messages: [],
      userInput: '',
      isLoading: false,
      selectedModel: '',
      models: [],
      sessionId: 'demo-session-' + Date.now(),
      activeTab: 'demo' // 'demo' 或 'learning'
    }
  },
  methods: {
    async sendMessage() {
      if (!this.userInput || this.isLoading) return
      const message = this.userInput.trim()
      this.userInput = ''
      this.isLoading = true

      this.messages.push({
        id: Date.now(),
        role: 'user',
        content: message,
        timestamp: new Date()
      })

      const agentMsg = {
        id: Date.now() + 1,
        role: 'agent',
        a2ui: null,
        timestamp: new Date()
      }
      this.messages.push(agentMsg)

      try {
        await sendMessageStream(
          message,
          this.sessionId,
          this.selectedModel,
          (chunk) => {
            agentMsg.a2ui = chunk
          }
        )
      } catch (error) {
        console.error('Error:', error)
        agentMsg.a2ui = {
          error: {
            code: 'NETWORK_ERROR',
            message: '网络错误，请检查后端服务是否启动'
          }
        }
      }
      this.isLoading = false
    },

    handleAction(action) {
      console.log('User action:', action)
      if (action.type === 'post') {
        const actionMsg = `用户执行了操作：${JSON.stringify(action.data)}`
        this.userInput = actionMsg
        this.sendMessage()
      }
    },

    async showDemoRestaurants() {
      try {
        const response = await getDemoRestaurants()
        this.messages.push({
          id: Date.now(),
          role: 'user',
          content: '查看附近餐厅',
          timestamp: new Date()
        })
        this.messages.push({
          id: Date.now() + 1,
          role: 'agent',
          a2ui: response,
          timestamp: new Date()
        })
      } catch (error) {
        console.error('Error:', error)
      }
    },

    async showDemoForm() {
      try {
        const response = await getDemoForm()
        this.messages.push({
          id: Date.now(),
          role: 'user',
          content: '餐厅预订',
          timestamp: new Date()
        })
        this.messages.push({
          id: Date.now() + 1,
          role: 'agent',
          a2ui: response,
          timestamp: new Date()
        })
      } catch (error) {
        console.error('Error:', error)
      }
    },

    testSimpleCard() {
      const response = {
        version: '0.9',
        surface: {
          id: 'simple-card',
          components: [
            {
              type: 'card',
              id: 'card-1',
              properties: {
                title: '这是一个简单卡片',
                subtitle: 'A2UI 基础示例',
                content: '这个卡片由 AI Agent 动态生成，展示了 A2UI 协议的核心功能。'
              },
              actions: [
                {
                  type: 'post',
                  label: '了解更多',
                  data: { action: 'learn_more' }
                }
              ]
            }
          ]
        },
        text: '这是一个简单的卡片示例，展示了 A2UI 的基础用法。'
      }

      this.messages.push({
        id: Date.now(),
        role: 'user',
        content: '展示一个简单卡片',
        timestamp: new Date()
      })
      this.messages.push({
        id: Date.now() + 1,
        role: 'agent',
        a2ui: response,
        timestamp: new Date()
      })
    },

    testChat() {
      this.userInput = '请为我推荐附近好吃的餐厅'
      this.sendMessage()
    },

    async clearSession() {
      try {
        await clearSession(this.sessionId)
        this.messages = []
        this.sessionId = 'demo-session-' + Date.now()
      } catch (error) {
        console.error('Error:', error)
      }
    },

    async onModelChange() {
      console.log('Model changed to:', this.selectedModel)
    },

    formatTime(timestamp) {
      return new Date(timestamp).toLocaleTimeString()
    },

    async loadModels() {
      try {
        this.models = await getModels()
      } catch (error) {
        console.error('Load models error:', error)
      }
    }
  },
  mounted() {
    this.loadModels()
  }
}
</script>

<style src="./styles/main.css"></style>
