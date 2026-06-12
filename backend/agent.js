/**
 * AI Agent - 使用 Bailian Provider 的 LLM 生成 A2UI 消息
 */

import Anthropic from '@anthropic-ai/sdk';
import { config } from './config.js';
import { a2ui } from './a2ui-builder.js';

// 初始化 Anthropic 客户端（兼容 Bailian Provider）
const client = new Anthropic({
  baseURL: config.llm.baseUrl,
  apiKey: config.llm.apiKey
});

/**
 * 清理 JSON 响应，去掉 Markdown 代码块标记
 * @param {string} text - 原始文本
 * @returns {string} 清理后的 JSON 文本
 */
function cleanJsonResponse(text) {
  let cleaned = text.trim();
  
  // 去掉开头的 ```json 或 ```
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7).trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3).trim();
  }
  
  // 去掉结尾的 ```
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3).trim();
  }
  
  return cleaned;
}

/**
 * AI Agent 类
 */
export class A2UIAgent {
  constructor(model = config.llm.defaultModel) {
    this.model = model;
    this.conversationHistory = [];
  }

  /**
   * 系统提示 - 告诉 AI 如何生成 A2UI 消息
   */
  getSystemPrompt() {
    return `你是一个智能助手，能够生成 A2UI (Agent to UI) 格式的响应。

A2UI 是一个协议，允许你通过 JSON 格式描述用户界面组件，而不是只返回文本。

## A2UI 核心概念

1. **Surface** - UI 容器（对话框、面板）
2. **Component** - UI 组件（卡片、表单、列表、按钮）
3. **Action** - 用户交互（点击、提交）

## 你可以创建的组件类型

### 1. 卡片 (Card)
用于展示信息，例如餐厅、产品等
\`\`\`json
{
  "type": "card",
  "id": "unique-id",
  "properties": {
    "title": "标题",
    "subtitle": "副标题",
    "content": "内容描述",
    "image": "图片URL（可选）"
  },
  "actions": [
    {
      "type": "post",
      "label": "查看详情",
      "data": { "action": "view_detail", "id": "123" }
    }
  ]
}
\`\`\`

### 2. 列表 (List)
用于展示多个项目的集合
\`\`\`json
{
  "type": "list",
  "id": "unique-id",
  "properties": {
    "title": "列表标题",
    "layout": "vertical"
  },
  "items": [
    {
      "type": "card",
      "id": "item-1",
      "properties": { "title": "项目1" }
    }
  ]
}
\`\`\`

### 3. 表单 (Form)
用于收集用户输入
\`\`\`json
{
  "type": "form",
  "id": "unique-id",
  "properties": {
    "title": "表单标题",
    "submitLabel": "提交"
  },
  "fields": [
    {
      "id": "field-1",
      "name": "username",
      "label": "用户名",
      "type": "text",
      "required": true,
      "placeholder": "请输入用户名"
    }
  ],
  "actions": [
    {
      "type": "submit",
      "label": "提交",
      "action": { "type": "post", "endpoint": "/submit" }
    }
  ]
}
\`\`\`

### 4. 按钮 (Button)
\`\`\`json
{
  "type": "button",
  "id": "unique-id",
  "properties": {
    "label": "按钮文字",
    "variant": "primary",
    "size": "medium"
  },
  "action": {
    "type": "post",
    "data": { "action": "click" }
  }
}
\`\`\`

### 5. 文本 (Text)
\`\`\`json
{
  "type": "text",
  "id": "unique-id",
  "properties": {
    "content": "文本内容",
    "variant": "body"
  }
}
\`\`\`

## 响应格式

你必须始终返回 A2UI 格式的 JSON，格式如下：

\`\`\`json
{
  "version": "0.9",
  "surface": {
    "id": "main-surface",
    "components": [
      // 你的组件放这里
    ]
  },
  "text": "可选的文字说明"
}
\`\`\`

## 常见场景

### 餐厅查询
当用户问"附近有什么好吃的餐厅"时，返回餐厅列表卡片

### 表单生成
当用户需要输入信息时，返回表单组件

### 信息展示
使用卡片展示结构化信息

## 重要规则

1. 始终返回有效的 JSON
2. 每个组件必须有唯一的 id
3. 合理使用组件类型
4. 为用户操作提供明确的 actions
5. 可以在 surface 中混合使用多种组件

现在，根据用户的需求生成合适的 A2UI 响应。`;
  }

  /**
   * 处理用户消息并生成 A2UI 响应
   * @param {string} userMessage - 用户消息
   * @param {object} context - 上下文信息
   * @returns {Promise<object>} A2UI 响应
   */
  async processMessage(userMessage, context = {}) {
    // 添加到对话历史
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    try {
      // 调用 LLM
      const response = await client.messages.create({
        model: this.model,
        max_tokens: 4096,
        system: this.getSystemPrompt(),
        messages: this.conversationHistory
      });

      // 提取响应内容
      const content = response.content[0];
      
      if (content.type === 'text') {
        // 清理响应文本，去掉 Markdown 代码块标记
        const cleanedText = cleanJsonResponse(content.text);
        
        // 尝试解析 JSON
        try {
          const a2uiResponse = JSON.parse(cleanedText);
          
          // 添加到对话历史
          this.conversationHistory.push({
            role: 'assistant',
            content: cleanedText
          });
          
          return a2uiResponse;
        } catch (parseError) {
          // 如果不是有效 JSON，包装成文本组件
          const textComponent = a2ui.createText({
            id: 'response-text',
            content: content.text,
            variant: 'body'
          });
          
          const surface = a2ui.createSurface('main-surface', [textComponent]);
          
          this.conversationHistory.push({
            role: 'assistant',
            content: JSON.stringify(surface)
          });
          
          return surface;
        }
      }

      throw new Error('Unexpected response type');
    } catch (error) {
      console.error('Agent error:', error);
      
      // 返回错误消息
      const errorComponent = a2ui.createText({
        id: 'error-message',
        content: `抱歉，处理您的请求时出现错误：${error.message}`,
        variant: 'body',
        color: 'error'
      });
      
      return a2ui.createSurface('error-surface', [errorComponent]);
    }
  }

  /**
   * 流式处理用户消息
   * @param {string} userMessage - 用户消息
   * @param {function} onChunk - 收到块时的回调
   * @param {object} context - 上下文信息
   */
  async processMessageStream(userMessage, onChunk, context = {}) {
    // 添加到对话历史
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    try {
      // 发送思考状态
      onChunk(a2ui.createStatusUpdate('main-surface', 'thinking', '正在思考...'));

      // 调用 LLM（流式）
      const stream = await client.messages.stream({
        model: this.model,
        max_tokens: 4096,
        system: this.getSystemPrompt(),
        messages: this.conversationHistory
      });

      let fullResponse = '';

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && 
            event.delta.type === 'text_delta') {
          fullResponse += event.delta.text;
          
          // 发送文本块
          onChunk({
            version: '0.9',
            streamDelta: {
              text: event.delta.text,
              isThinking: true
            }
          });
        }
      }

      // 清理响应文本，去掉 Markdown 代码块标记
      const cleanedResponse = cleanJsonResponse(fullResponse);
      
      // 尝试解析完整响应
      try {
        const a2uiResponse = JSON.parse(cleanedResponse);
        
        // 发送最终 A2UI 响应
        onChunk({
          version: '0.9',
          ...a2uiResponse,
          isComplete: true
        });
        
        // 添加到对话历史
        this.conversationHistory.push({
          role: 'assistant',
          content: cleanedResponse
        });
      } catch (parseError) {
        // 包装成文本组件
        const textComponent = a2ui.createText({
          id: 'response-text',
          content: fullResponse,
          variant: 'body'
        });
        
        const surface = a2ui.createSurface('main-surface', [textComponent]);
        
        onChunk({
          version: '0.9',
          ...surface,
          isComplete: true
        });
        
        this.conversationHistory.push({
          role: 'assistant',
          content: JSON.stringify(surface)
        });
      }

    } catch (error) {
      console.error('Stream error:', error);
      
      const errorComponent = a2ui.createText({
        id: 'error-message',
        content: `错误：${error.message}`,
        variant: 'body',
        color: 'error'
      });
      
      onChunk(a2ui.createSurface('error-surface', [errorComponent]));
    }
  }

  /**
   * 清除对话历史
   */
  clearHistory() {
    this.conversationHistory = [];
  }

  /**
   * 切换模型
   */
  setModel(model) {
    this.model = model;
  }
}

// 导出默认实例
export const agent = new A2UIAgent();