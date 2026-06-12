/**
 * A2UI API 通信工具
 * 与后端服务器通信
 */

import axios from 'axios'

const API_BASE_URL = '/api'

/**
 * 发送消息（非流式）
 */
export async function sendMessage(message, sessionId = 'default', model = null) {
  try {
    const response = await axios.post(`${API_BASE_URL}/chat`, {
      message,
      sessionId,
      model
    })
    return response.data
  } catch (error) {
    console.error('Send message error:', error)
    throw error
  }
}

/**
 * 发送消息（流式）
 */
export async function sendMessageStream(message, sessionId = 'default', model = null, onChunk) {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message,
        sessionId,
        model
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      
      if (done) break
      
      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          
          if (data === '[DONE]') {
            return
          }
          
          try {
            const parsed = JSON.parse(data)
            onChunk(parsed)
          } catch (e) {
            console.error('Parse error:', e)
          }
        }
      }
    }
  } catch (error) {
    console.error('Stream error:', error)
    throw error
  }
}

/**
 * 获取可用模型列表
 */
export async function getModels() {
  try {
    const response = await axios.get(`${API_BASE_URL}/models`)
    return response.data.models
  } catch (error) {
    console.error('Get models error:', error)
    throw error
  }
}

/**
 * 清除会话
 */
export async function clearSession(sessionId) {
  try {
    const response = await axios.delete(`${API_BASE_URL}/session/${sessionId}`)
    return response.data
  } catch (error) {
    console.error('Clear session error:', error)
    throw error
  }
}

/**
 * 获取演示数据
 */
export async function getDemoRestaurants() {
  try {
    const response = await axios.get(`${API_BASE_URL}/demo/restaurants`)
    return response.data
  } catch (error) {
    console.error('Get demo restaurants error:', error)
    throw error
  }
}

export async function getDemoForm() {
  try {
    const response = await axios.get(`${API_BASE_URL}/demo/form`)
    return response.data
  } catch (error) {
    console.error('Get demo form error:', error)
    throw error
  }
}