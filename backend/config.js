/**
 * A2UI Backend Configuration
 * 集成 Bailian Provider 的 AI 模型
 * 从环境变量读取 API 信息（更安全、更灵活）
 */

export const config = {
  // Bailian Provider 配置（Anthropic 兼容 API）
  // 从环境变量读取，如果环境变量不存在则使用默认值
  llm: {
    baseUrl: process.env.LLM_BASE_URL || 'http://0yc4r0gn901.copilot.rds.aliyuncs.com/apps/anthropic',
    apiKey: process.env.LLM_API_KEY || 'sk-rds-b3t7xbo29mresn6jdqf2kig6o53xg5up',
    defaultModel: process.env.LLM_DEFAULT_MODEL || 'qwen-flash',
    models: {
      flash: 'qwen-flash',      // 快速响应
      plus: 'qwen-plus',        // 标准模型
      max: 'qwen3-max',         // 高级推理
      deepseek: 'deepseek-v3.2' // DeepSeek
    }
  },
  
  // 服务器配置
  server: {
    port: parseInt(process.env.SERVER_PORT) || 3000,
    corsOrigin: process.env.SERVER_CORS_ORIGIN || 'http://localhost:5173'
  },
  
  // A2UI 配置
  a2ui: {
    version: '0.9',
    protocolVersion: 'v0.9'
  }
};