/**
 * A2UI Message Builder
 * 构建符合 A2UI 协议的 JSON 消息
 * 
 * A2UI 协议核心概念：
 * 1. Surface - UI 容器（如对话框、面板）
 * 2. Component - UI 组件（如卡片、按钮、表单）
 * 3. Data - 数据绑定
 * 4. Action - 用户交互
 */

export class A2UIBuilder {
  constructor() {
    this.version = '0.9';
  }

  /**
   * 创建 Surface（界面容器）
   * Surface 是 A2UI 的根容器，包含多个 component
   */
  createSurface(surfaceId, components = []) {
    return {
      version: this.version,
      surface: {
        id: surfaceId,
        components: components,
        metadata: {
          createdAt: new Date().toISOString()
        }
      }
    };
  }

  /**
   * 创建卡片组件
   */
  createCard(options) {
    const {
      id,
      title,
      subtitle,
      content,
      image,
      actions = [],
      data = {}
    } = options;

    return {
      type: 'card',
      id: id,
      properties: {
        title: title,
        subtitle: subtitle,
        content: content,
        image: image
      },
      actions: actions,
      data: data
    };
  }

  /**
   * 创建列表组件
   */
  createList(options) {
    const {
      id,
      items = [],
      title,
      layout = 'vertical', // vertical | horizontal | grid
      emptyMessage = '暂无数据'
    } = options;

    return {
      type: 'list',
      id: id,
      properties: {
        title: title,
        layout: layout,
        emptyMessage: emptyMessage
      },
      items: items,
      data: { items: items }
    };
  }

  /**
   * 创建表单组件
   */
  createForm(options) {
    const {
      id,
      title,
      fields = [],
      submitAction,
      submitLabel = '提交'
    } = options;

    return {
      type: 'form',
      id: id,
      properties: {
        title: title,
        submitLabel: submitLabel
      },
      fields: fields,
      actions: submitAction ? [{
        type: 'submit',
        label: submitLabel,
        action: submitAction
      }] : []
    };
  }

  /**
   * 创建表单字段
   */
  createFormField(options) {
    const {
      id,
      name,
      label,
      type = 'text', // text | number | email | password | select | textarea | date | checkbox
      required = false,
      placeholder,
      defaultValue,
      options: fieldOptions = [] // for select type
    } = options;

    return {
      id: id,
      name: name,
      label: label,
      type: type,
      required: required,
      placeholder: placeholder,
      defaultValue: defaultValue,
      options: fieldOptions
    };
  }

  /**
   * 创建按钮组件
   */
  createButton(options) {
    const {
      id,
      label,
      variant = 'primary', // primary | secondary | outline | ghost
      size = 'medium', // small | medium | large
      action,
      disabled = false
    } = options;

    return {
      type: 'button',
      id: id,
      properties: {
        label: label,
        variant: variant,
        size: size,
        disabled: disabled
      },
      action: action
    };
  }

  /**
   * 创建容器组件
   */
  createContainer(options) {
    const {
      id,
      layout = 'vertical', // vertical | horizontal | grid
      children = [],
      padding = 'medium',
      gap = 'medium'
    } = options;

    return {
      type: 'container',
      id: id,
      properties: {
        layout: layout,
        padding: padding,
        gap: gap
      },
      children: children
    };
  }

  /**
   * 创建文本组件
   */
  createText(options) {
    const {
      id,
      content,
      variant = 'body', // heading | title | body | caption
      color = 'primary'
    } = options;

    return {
      type: 'text',
      id: id,
      properties: {
        content: content,
        variant: variant,
        color: color
      }
    };
  }

  /**
   * 创建分割线组件
   */
  createDivider(id) {
    return {
      type: 'divider',
      id: id
    };
  }

  /**
   * 创建图片组件
   */
  createImage(options) {
    const {
      id,
      src,
      alt,
      width,
      height,
      fit = 'cover' // cover | contain | fill | none
    } = options;

    return {
      type: 'image',
      id: id,
      properties: {
        src: src,
        alt: alt,
        width: width,
        height: height,
        fit: fit
      }
    };
  }

  /**
   * 创建操作按钮
   */
  createAction(options) {
    const {
      type = 'post', // post | link | callback
      label,
      url,
      callback,
      data = {}
    } = options;

    return {
      type: type,
      label: label,
      url: url,
      callback: callback,
      data: data
    };
  }

  /**
   * 创建流式消息块
   * 用于渐进式渲染
   */
  createStreamChunk(chunkId, component, isLast = false) {
    return {
      version: this.version,
      chunk: {
        id: chunkId,
        component: component,
        isLast: isLast,
        timestamp: Date.now()
      }
    };
  }

  /**
   * 创建错误消息
   */
  createError(errorCode, message, details = {}) {
    return {
      version: this.version,
      error: {
        code: errorCode,
        message: message,
        details: details,
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * 创建状态更新消息
   */
  createStatusUpdate(surfaceId, status, message = '') {
    return {
      version: this.version,
      status: {
        surfaceId: surfaceId,
        status: status, // thinking | loading | error | complete
        message: message,
        timestamp: Date.now()
      }
    };
  }

  /**
   * 创建表格组件
   */
  createTable(options) {
    const {
      id,
      title,
      columns = [],
      data = [],
      sortable = false,
      hoverable = true,
      pagination = false,
      pageSize = 10
    } = options;

    return {
      type: 'table',
      id: id,
      properties: {
        title: title,
        sortable: sortable,
        hoverable: hoverable,
        pagination: pagination,
        pageSize: pageSize
      },
      columns: columns,
      data: data
    };
  }

  /**
   * 创建表格列
   */
  createTableColumn(options) {
    const {
      key,
      label,
      sortable = false,
      type = 'text', // text | badge | action
      render,
      badgeStyle,
      actions = []
    } = options;

    return {
      key: key,
      label: label,
      sortable: sortable,
      type: type,
      render: render,
      badgeStyle: badgeStyle,
      actions: actions
    };
  }

  /**
   * 创建步骤条组件
   */
  createSteps(options) {
    const {
      id,
      title,
      steps = [],
      current = 0,
      direction = 'horizontal', // horizontal | vertical
      showActions = false
    } = options;

    return {
      type: 'steps',
      id: id,
      properties: {
        title: title,
        current: current,
        direction: direction,
        showActions: showActions
      },
      steps: steps
    };
  }

  /**
   * 创建步骤项
   */
  createStep(options) {
    const {
      id,
      title,
      description,
      status = 'pending' // pending | active | completed
    } = options;

    return {
      id: id,
      title: title,
      description: description,
      status: status
    };
  }

  /**
   * 创建标签页组件
   */
  createTabs(options) {
    const {
      id,
      tabs = [],
      defaultActive = 0
    } = options;

    return {
      type: 'tabs',
      id: id,
      properties: {
        defaultActive: defaultActive
      },
      tabs: tabs
    };
  }

  /**
   * 创建标签页项
   */
  createTab(options) {
    const {
      id,
      label,
      children = []
    } = options;

    return {
      id: id,
      label: label,
      children: children
    };
  }

  /**
   * 创建对话框组件
   */
  createModal(options) {
    const {
      id,
      title,
      children = [],
      actions = [],
      closable = true,
      width = '600px'
    } = options;

    return {
      type: 'modal',
      id: id,
      properties: {
        title: title,
        closable: closable,
        width: width
      },
      children: children,
      actions: actions
    };
  }
}

// 导出单例
export const a2ui = new A2UIBuilder();