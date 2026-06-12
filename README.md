# 🤖 A2UI Demo - Google A2UI 协议学习项目

这是一个完整的学习项目，帮助你理解 Google 的 **A2UI (Agent to UI)** 协议，包括如何在日常 Web 开发中应用它。

## 📖 什么是 A2UI？

**A2UI (Agent to UI)** 是 Google 推出的**声明式 UI 协议**，专为 AI Agent 驱动的界面设计。

### 核心概念

传统 AI Agent 只能返回文本，用户体验有限。A2UI 让 Agent 能够生成**丰富的、交互式的用户界面**：

```
传统方式：
User: "附近有什么好吃的餐厅？"
Agent: "我为您找到了3家餐厅：1. 老北京涮羊肉... 2. 川味轩..." (纯文本)

A2UI 方式：
User: "附近有什么好吃的餐厅？"
Agent: 返回 JSON，包含餐厅卡片、按钮、评分等信息（动态 UI）
```

### 工作原理

```
┌─────────┐       ┌────────────┐       ┌──────────────┐
│  用户    │──────>│  AI Agent  │──────>│  前端渲染器   │
└─────────┘       └────────────┘       └──────────────┘
     ↓                  ↓                      ↓
  发送消息        调用 LLM + 生成 JSON        解析 + 渲染组件
                    ↓                      ↓
              A2UI 消息格式          Vue/React/Flutter 组件
```

**工作流程**：
1. 用户发送消息给 AI Agent
2. Agent 调用 LLM (如 Qwen、DeepSeek) 处理
3. Agent 生成 A2UI JSON 消息（结构 + 数据）
4. 消息流式传输到客户端
5. 客户端用原生组件渲染（Vue/React/Flutter 等）
6. 用户交互 → 发送操作回 Agent
7. Agent 响应更新的 A2UI 消息

### A2UI 消息格式

```json
{
  "version": "0.9",
  "surface": {
    "id": "main-surface",
    "components": [
      {
        "type": "card",
        "id": "restaurant-1",
        "properties": {
          "title": "老北京涮羊肉",
          "subtitle": "火锅 · 4.8⭐ · 1.2km",
          "image": "https://example.com/hotpot.jpg"
        },
        "actions": [
          {
            "type": "post",
            "label": "查看详情",
            "data": { "restaurantId": "r1" }
          }
        ]
      }
    ]
  },
  "text": "我为您找到了3家优质餐厅"
}
```

## 🏗️ 项目结构

```
a2ui-demo/
├── backend/              # Node.js 后端
│   ├── server.js         # Express 服务器 + API 路由
│   ├── agent.js          # AI Agent（调用 Bailian LLM）
│   ├── a2ui-builder.js   # A2UI 消息构建器
│   ├── config.js         # 配置文件（LLM API）
│   └── package.json
│
├── frontend/             # Vue 3 前端
│   ├── src/
│   │   ├── components/
│   │   │   ├── A2UIRenderer.vue    # A2UI 渲染器
│   │   │   └── A2UIComponent.vue   # 各种 A2UI 组件
│   │   ├── utils/
│   │   │   └── api.js              # API 通信
│   │   ├── styles/
│   │   │   └── main.css            # 样式
│   │   ├── App.vue                 # 主应用
│   │   └── main.js                 # Vue 入口
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md             # 本文档
```

## 🚀 如何运行

### 1. 安装依赖

```bash
# 后端
cd backend
npm install

# 前端
cd frontend
npm install
```

### 2. 启动后端

```bash
cd backend
npm run dev
```

后端将在 **http://localhost:3000** 运行

**后端 API 端点**：
- `GET  /api/health` - 健康检查
- `GET  /api/models` - 获取可用模型列表
- `POST /api/chat` - 处理消息（非流式）
- `POST /api/chat/stream` - 处理消息（流式）
- `DELETE /api/session/:id` - 清除会话
- `PUT /api/session/:id/model` - 切换模型
- `GET /api/demo/restaurants` - 餐厅列表示例
- `GET /api/demo/form` - 表单示例

### 3. 启动前端

```bash
cd frontend
npm run dev
```

前端将在 **http://localhost:5173** 运行，并自动代理 `/api` 到后端

### 4. 访问应用

打开浏览器访问：**http://localhost:5173**

## 🎯 核心组件详解

### 后端：AI Agent (`backend/agent.js`)

**Agent 的职责**：
1. 接收用户消息
2. 调用 LLM（Bailian Provider 的 Qwen 等模型）
3. 解析 LLM 响应
4. 生成 A2UI JSON 消息

**关键代码**：

```javascript
// 系统提示：告诉 AI 如何生成 A2UI
const systemPrompt = `你是一个智能助手，能够生成 A2UI 格式的响应。

A2UI 是一个协议，允许你通过 JSON 格式描述用户界面组件。

你可以创建的组件类型：
- card（卡片）
- list（列表）
- form（表单）
- button（按钮）
- text（文本）

响应格式：
{
  "version": "0.9",
  "surface": {
    "id": "main-surface",
    "components": [...]
  },
  "text": "可选的文字说明"
}`;

// 调用 LLM
const response = await client.messages.create({
  model: 'qwen-flash',
  max_tokens: 4096,
  system: systemPrompt,
  messages: [{ role: 'user', content: userMessage }]
});

// 解析响应并返回 A2UI
return JSON.parse(response.content[0].text);
```

### 前端：A2UI 渲染器 (`frontend/src/components/A2UIRenderer.vue`)

**渲染器的职责**：
1. 接收 A2UI JSON 数据
2. 解析 `surface` 和 `components`
3. 递归渲染所有组件
4. 处理用户交互事件
5. 显示状态信息（thinking、loading 等）

**关键代码**：

```vue
<template>
  <div class="a2ui-renderer">
    <!-- 渲染 Surface -->
    <div v-if="surface" class="a2ui-surface">
      <A2UIComponent 
        v-for="component in surface.components"
        :key="component.id"
        :component="component"
        @action="handleAction"
      />
    </div>
  </div>
</template>

<script>
methods: {
  processMessage(msg) {
    if (msg.surface) {
      this.surface = msg.surface;
    }
  },
  handleAction(action) {
    this.$emit('action', action);
  }
}
</script>
```

### 前端：A2UI 组件 (`frontend/src/components/A2UIComponent.vue`)

**支持的组件类型**：

| 类型 | 用途 | 示例场景 |
|------|------|---------|
| `text` | 文本展示 | 标题、段落、说明文字 |
| `card` | 信息卡片 | 餐厅、产品、文章 |
| `list` | 项目列表 | 搜索结果、数据集合 |
| `form` | 收集输入 | 预订表单、反馈表单 |
| `button` | 操作按钮 | 提交、查看详情 |
| `image` | 图片展示 | 产品图片、封面 |
| `container` | 布局容器 | 组合多个组件 |
| `divider` | 分割线 | 视觉分隔 |

**组件结构**：

```javascript
{
  type: 'card',           // 组件类型
  id: 'restaurant-1',     // 唯一标识
  properties: {           // 属性
    title: '标题',
    subtitle: '副标题',
    image: '图片URL'
  },
  actions: [],            // 用户操作
  data: {}                // 数据绑定
}
```

## 📚 学习要点

### 1. A2UI vs 传统方式

| 维度 | 传统方式 | A2UI 方式 |
|------|---------|----------|
| **响应格式** | 纯文本 | JSON UI 组件 |
| **用户体验** | 需要用户阅读文本 | 直接展示可视化 UI |
| **安全性** | HTML/JS 可能 XSS | 声明式 JSON，不执行代码 |
| **跨平台** | 需要各平台适配 | 同一 JSON，处处渲染 |
| **性能** | iframe/WebView | 原生组件渲染 |
| **灵活性** | 固定 UI | Agent 动态生成 |

### 2. 核心优势

#### ✅ 安全性
- 声明式 JSON，不执行任意代码
- 避免 XSS、注入攻击
- 客户端控制渲染逻辑

#### ✅ 跨平台
- 同一份 JSON 可在：
  - Web (Vue、React、Angular、Lit)
  - Mobile (Flutter、iOS SwiftUI、Android)
  - Desktop (Electron、原生应用)
- **一次生成，处处渲染**

#### ✅ 框架无关
- Agent 不关心前端框架
- 前端使用自己的组件库渲染
- 例如：Vue 用 Element UI，React 用 Ant Design

#### ✅ 渐进式渲染
- UI 随 Agent 思考逐步出现
- 流式传输，响应更快
- 类似 ChatGPT 的文本流，但对象是 UI 组件

#### ✅ LLM 友好
- JSON 格式易于 LLM 生成
- 结构清晰，减少出错
- 可提供模板和约束

### 3. 设计模式

#### Agent → Client 通信

```
Agent 发送：
{
  version: "0.9",
  surface: { ... },
  text: "可选说明"
}

Client 响应：
{
  action: "click",
  data: { ... },
  timestamp: ...
}
```

#### 组件递归渲染

```
Surface
  └─ Container
      ├─ Text (标题)
      ├─ List
      │   ├─ Card (项目1)
      │   ├─ Card (项目2)
      │   └─ Card (项目3)
      └─ Button (操作)
```

#### 状态管理

```javascript
// 状态类型
- thinking: Agent 正在思考
- loading: 加载数据
- error: 错误信息
- complete: 渲染完成
```

### 4. 最佳实践

#### 🎯 Agent 设计
1. 提供清晰的系统提示，教 AI 如何生成 A2UI
2. 预定义常用组件模板
3. 处理 LLM 解析失败的情况
4. 合理使用流式响应

#### 🎨 前端设计
1. 创建可复用的组件渲染器
2. 保持渲染逻辑简洁
3. 处理未知组件类型（fallback）
4. 支持渐进式渲染

#### 🔧 API 设计
1. 支持非流式和流式两种模式
2. 提供会话管理
3. 支持模型切换
4. 错误处理和日志

#### 💡 用户体验
1. 显示思考状态
2. 渐进式渲染 UI
3. 清晰的错误提示
4. 流畅的交互反馈

## 🔨 如何应用在日常 Web 开发

### 场景 1：智能客服

**需求**：用户咨询产品问题，Agent 返回产品卡片、操作按钮

**实现**：
```javascript
// Agent 返回产品卡片
{
  surface: {
    components: [
      {
        type: 'card',
        properties: {
          title: 'iPhone 15 Pro',
          subtitle: '￥7999',
          image: 'iphone.jpg'
        },
        actions: [
          { type: 'post', label: '查看详情', data: { productId: 'p1' } },
          { type: 'post', label: '购买', data: { action: 'buy', productId: 'p1' } }
        ]
      }
    ]
  }
}
```

### 场景 2：数据可视化

**需求**：Agent 返回数据图表、筛选按钮

**实现**：
```javascript
{
  surface: {
    components: [
      { type: 'text', properties: { content: '销售数据报告', variant: 'heading' } },
      { type: 'chart', properties: { type: 'bar', data: [...] } }, // 自定义组件
      {
        type: 'container',
        properties: { layout: 'horizontal' },
        children: [
          { type: 'button', properties: { label: '查看详情' } },
          { type: 'button', properties: { label: '导出数据' } }
        ]
      }
    ]
  }
}
```

### 场景 3：表单生成

**需求**：动态生成调查问卷、预订表单

**实现**：
```javascript
{
  surface: {
    components: [
      {
        type: 'form',
        fields: [
          { name: 'name', label: '姓名', type: 'text', required: true },
          { name: 'email', label: '邮箱', type: 'email', required: true },
          { name: 'feedback', label: '反馈', type: 'textarea' }
        ]
      }
    ]
  }
}
```

### 场景 4：多轮对话

**需求**：用户连续提问，Agent 动态调整 UI

**实现**：
```javascript
// 第一轮：返回列表
{ surface: { components: [{ type: 'list', items: [...] }] } }

// 用户点击某个卡片
// 第二轮：返回详情
{ surface: { components: [{ type: 'card', properties: { detail: true } }] } }
```

## 🔌 自定义组件扩展

A2UI 支持自定义组件，扩展协议：

### 1. 定义自定义组件

```javascript
// backend/a2ui-builder.js
createChart(options) {
  return {
    type: 'chart',
    id: options.id,
    properties: {
      chartType: options.chartType, // bar, line, pie
      data: options.data,
      title: options.title
    }
  };
}
```

### 2. 前端实现渲染

```vue
<!-- frontend/src/components/A2UIComponent.vue -->
<div v-else-if="component.type === 'chart'" class="a2ui-chart">
  <!-- 使用 ECharts 或其他图表库 -->
  <EChartsRenderer :data="component.properties.data" />
</div>
```

### 3. Agent 描述中使用

```json
{
  "type": "chart",
  "id": "sales-chart",
  "properties": {
    "chartType": "bar",
    "data": [...]
  }
}
```

## 🌟 A2UI 生态资源

- **官方网站**: https://a2ui.org
- **GitHub**: https://github.com/a2ui/a2ui
- **协议规范**: https://a2ui.org/spec
- **Google Blog**: https://developers.googleblog.com/introducing-a2ui
- **CopilotKit 教程**: https://copilotkit.ai/blog/build-with-googles-new-a2ui-spec
- **视频教程**: https://www.youtube.com/watch?v=PS8mZFhodfE

## 🤔 常见问题

### Q: A2UI 和 React Server Components 有什么区别？

**A**: 
- RSC 是服务器渲染 React 组件，需要 React 生态
- A2UI 是协议层，框架无关，支持 Vue/React/Flutter/原生
- A2UI 专为 AI Agent 生成优化

### Q: A2UI 如何处理复杂交互？

**A**:
- 用户交互通过 `action` 发送回 Agent
- Agent 根据交互更新 A2UI 消息
- 前端渲染新的 UI 状态

### Q: 如何保证 A2UI JSON 的正确性？

**A**:
- 在系统提示中提供清晰的组件定义
- 使用 JSON Schema 验证
- 提供错误 fallback 处理

### Q: A2UI 适合哪些场景？

**A**:
- ✅ 智能客服、助手
- ✅ 数据查询、可视化
- ✅ 动态表单生成
- ✅ 多步骤流程引导
- ✅ 实时信息展示
- ❌ 需要复杂动画的 UI（A2UI 专注于功能性 UI）

## 🎉 总结

通过本项目，你学到了：

1. ✅ **A2UI 协议核心概念**：Surface、Component、Action
2. ✅ **Agent 如何生成 A2UI**：调用 LLM + 系统提示
3. ✅ **前端如何渲染 A2UI**：递归解析 + 组件映射
4. ✅ **流式响应实现**：Server-Sent Events
5. ✅ **用户交互处理**：Action → Agent → 更新 UI
6. ✅ **如何扩展自定义组件**
7. ✅ **如何应用在日常 Web 开发**

## 📝 下一步

1. 尝试修改 Agent 的系统提示，生成不同的 UI
2. 添加自定义组件（如图表、地图）
3. 优化 UI 样式和交互体验
4. 集成到你的实际项目中

---
 
**日期**: 2026-06-12  
**License**: MIT