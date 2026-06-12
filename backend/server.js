/**
 * A2UI Backend Server
 * 提供 REST API 端点供前端调用
 */

// Load environment variables from .env file
// 必须在所有其他 import 之前加载，这样环境变量才能在后续代码中使用
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { A2UIAgent } from './agent.js';

const app = express();

// 中间件
app.use(cors({
  origin: config.server.corsOrigin,
  credentials: true
}));
app.use(express.json());

// 创建 Agent 实例
const agents = new Map(); // 为每个会话创建独立的 agent

/**
 * 获取或创建 Agent
 */
function getOrCreateAgent(sessionId) {
  if (!agents.has(sessionId)) {
    agents.set(sessionId, new A2UIAgent());
  }
  return agents.get(sessionId);
}

/**
 * 健康检查
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'A2UI Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

/**
 * 获取可用模型列表
 */
app.get('/api/models', (req, res) => {
  res.json({
    models: [
      {
        id: 'qwen-flash',
        name: 'Qwen Flash (快速)',
        description: '快速响应，适合简单任务'
      },
      {
        id: 'qwen-plus',
        name: 'Qwen Plus (标准)',
        description: '标准模型，平衡速度和质量'
      },
      {
        id: 'qwen3-max',
        name: 'Qwen3 Max (高级)',
        description: '高级推理能力'
      },
      {
        id: 'deepseek-v3.2',
        name: 'DeepSeek V3.2',
        description: '强大的推理能力'
      }
    ]
  });
});

/**
 * 处理用户消息（非流式）
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId = 'default', model } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: '消息不能为空' });
    }

    const agent = getOrCreateAgent(sessionId);
    
    // 如果指定了模型，切换模型
    if (model) {
      agent.setModel(model);
    }

    console.log(`[${new Date().toISOString()}] Session: ${sessionId}, Message: ${message}`);
    
    // 处理消息
    const response = await agent.processMessage(message);
    
    res.json(response);
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: '处理消息失败',
      message: error.message 
    });
  }
});

/**
 * 处理用户消息（流式）
 */
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { message, sessionId = 'default', model } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: '消息不能为空' });
    }

    const agent = getOrCreateAgent(sessionId);
    
    if (model) {
      agent.setModel(model);
    }

    console.log(`[${new Date().toISOString()}] Stream - Session: ${sessionId}, Message: ${message}`);

    // 设置 SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // 处理流式消息
    await agent.processMessageStream(
      message,
      (chunk) => {
        // 发送 SSE 事件
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }
    );

    // 结束响应
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Stream error:', error);
    res.status(500).json({ 
      error: '流式处理失败',
      message: error.message 
    });
  }
});

/**
 * 清除会话历史
 */
app.delete('/api/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  
  if (agents.has(sessionId)) {
    agents.get(sessionId).clearHistory();
    agents.delete(sessionId);
  }
  
  res.json({ 
    success: true,
    message: '会话已清除' 
  });
});

/**
 * 切换模型
 */
app.put('/api/session/:sessionId/model', (req, res) => {
  const { sessionId } = req.params;
  const { model } = req.body;
  
  if (!agents.has(sessionId)) {
    return res.status(404).json({ error: '会话不存在' });
  }
  
  const agent = agents.get(sessionId);
  agent.setModel(model);
  
  res.json({ 
    success: true,
    message: `已切换到模型: ${model}` 
  });
});

/**
 * 示例：生成餐厅列表
 * 这是一个预设的示例，演示如何生成 A2UI 响应
 */
app.get('/api/demo/restaurants', (req, res) => {
  // 模拟餐厅数据
  const restaurants = [
    {
      id: 'r1',
      name: '老北京涮羊肉',
      cuisine: '火锅',
      rating: 4.8,
      distance: '1.2km',
      price: '￥110',
      image: '/header.jpg'
    },
    {
      id: 'r2',
      name: '川味轩',
      cuisine: '川菜',
      rating: 4.6,
      distance: '0.8km',
      price: '￥123',
      image: '/header.jpg'
    },
    {
      id: 'r3',
      name: '樱花寿司',
      cuisine: '日料',
      rating: 4.9,
      distance: '2.1km',
      price: '￥229',
      image: '/header.jpg'
    }
  ];

  // 构建 A2UI 响应
  const response = {
    version: '0.9',
    surface: {
      id: 'restaurant-list',
      components: [
        {
          type: 'text',
          id: 'header',
          properties: {
            content: '为您推荐以下餐厅',
            variant: 'heading',
            color: 'primary'
          }
        },
        {
          type: 'list',
          id: 'restaurants',
          properties: {
            layout: 'vertical'
          },
          items: restaurants.map(r => ({
            type: 'card',
            id: `restaurant-${r.id}`,
            properties: {
              title: r.name,
              subtitle: `${r.cuisine} · ${r.rating}⭐ · ${r.distance}`,
              content: `人均消费: ${r.price}`,
              image: r.image
            },
            actions: [
              {
                type: 'post',
                label: '查看详情',
                data: { action: 'view_detail', restaurantId: r.id }
              },
              {
                type: 'post',
                label: '预订',
                data: { action: 'book', restaurantId: r.id },
                variant: 'primary'
              }
            ]
          }))
        }
      ]
    },
    text: '我为您找到了3家附近的优质餐厅，您想了解哪一家的详细信息？'
  };

  res.json(response);
});

/**
 * 示例：生成表单
 */
app.get('/api/demo/form', (req, res) => {
  const response = {
    version: '0.9',
    surface: {
      id: 'booking-form',
      components: [
        {
          type: 'text',
          id: 'form-title',
          properties: {
            content: '餐厅预订',
            variant: 'heading',
            color: 'primary'
          }
        },
        {
          type: 'form',
          id: 'booking',
          properties: {
            title: '请填写预订信息',
            submitLabel: '提交预订'
          },
          fields: [
            {
              id: 'name',
              name: 'name',
              label: '姓名',
              type: 'text',
              required: true,
              placeholder: '请输入您的姓名'
            },
            {
              id: 'phone',
              name: 'phone',
              label: '手机号',
              type: 'text',
              required: true,
              placeholder: '请输入手机号'
            },
            {
              id: 'date',
              name: 'date',
              label: '预订日期',
              type: 'date',
              required: true
            },
            {
              id: 'time',
              name: 'time',
              label: '预订时间',
              type: 'text',
              required: true,
              placeholder: '例如: 18:00'
            },
            {
              id: 'people',
              name: 'people',
              label: '用餐人数',
              type: 'number',
              required: true,
              placeholder: '请输入人数'
            },
            {
              id: 'notes',
              name: 'notes',
              label: '备注',
              type: 'textarea',
              required: false,
              placeholder: '如有特殊要求请备注'
            }
          ],
          actions: [
            {
              type: 'submit',
              label: '提交预订',
              action: {
                type: 'post',
                endpoint: '/api/book'
              }
            }
          ]
        }
      ]
    },
    text: '请填写以下信息完成预订'
  };

  res.json(response);
});

// 启动服务器
app.listen(config.server.port, () => {
  console.log('🚀 A2UI Backend Server is running!');
  console.log(`📍 Server: http://localhost:${config.server.port}`);
  console.log(`🔗 API Base URL: http://localhost:${config.server.port}/api`);
  console.log(`🤖 Default Model: ${config.llm.defaultModel}`);
  console.log('');
  console.log('📚 Available Endpoints:');
  console.log('  GET  /api/health          - 健康检查');
  console.log('  GET  /api/models          - 获取可用模型');
  console.log('  POST /api/chat             - 处理消息（非流式）');
  console.log('  POST /api/chat/stream      - 处理消息（流式）');
  console.log('  DELETE /api/session/:id    - 清除会话');
  console.log('  PUT /api/session/:id/model - 切换模型');
  console.log('');
  console.log('🎯 Demo Endpoints:');
  console.log('  GET /api/demo/restaurants  - 餐厅列表示例');
  console.log('  GET /api/demo/form         - 表单示例');
});