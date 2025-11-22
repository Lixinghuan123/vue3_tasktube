<script setup>
import { ref, onMounted, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import { Draggable } from 'vuedraggable'

// 任务数据结构
const tasks = ref([])
const completedTasks = ref([])
const showModal = ref(false)
const showEditModal = ref(false)
const currentTask = ref(null)
const tooltipVisible = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const tooltipTask = ref(null)

// 表情列表
const emojis = ['😊', '😂', '😍', '😎', '🤔', '😴', '😤', '😢', '🎉', '🤩']

// 计算属性：获取随机表情
const randomEmoji = computed(() => {
  return emojis[Math.floor(Math.random() * emojis.length)]
})

// 打开新建任务模态框
const openModal = () => {
  currentTask.value = {
    id: uuidv4(),
    title: '',
    content: '',
    createdAt: new Date().toISOString(),
    emoji: randomEmoji.value
  }
  showModal.value = true
}

// 打开编辑任务模态框
const openEditModal = (task) => {
  currentTask.value = JSON.parse(JSON.stringify(task))
  showEditModal.value = true
}

// 保存任务
const saveTask = () => {
  if (!currentTask.value.title.trim()) return
  
  // 检查是新建还是编辑
  const existingIndex = tasks.value.findIndex(t => t.id === currentTask.value.id)
  if (existingIndex !== -1) {
    tasks.value[existingIndex] = currentTask.value
  } else {
    tasks.value.push(currentTask.value)
  }
  
  showModal.value = false
  showEditModal.value = false
  currentTask.value = null
}

// 删除任务
const deleteTask = (task, list) => {
  const index = list.value.findIndex(t => t.id === task.id)
  if (index !== -1) {
    list.value.splice(index, 1)
  }
}

// 显示工具提示
const showTooltip = (task, event) => {
  tooltipTask.value = task
  tooltipPosition.value = {
    x: event.clientX + 10,
    y: event.clientY + 10
  }
  tooltipVisible.value = true
}

// 隐藏工具提示
const hideTooltip = () => {
  tooltipVisible.value = false
}



// 拖拽结束处理
const handleDragEnd = (evt) => {
  // 拖拽事件会自动更新数组，这里不需要额外处理
}

// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 格式化文本
const formatText = (type, event = null) => {
  if (event) event.preventDefault()
  
  const textarea = document.getElementById('task-content')
  if (!textarea) return
  
  const startPos = textarea.selectionStart
  const endPos = textarea.selectionEnd
  const selectedText = textarea.value.substring(startPos, endPos)
  
  let formattedText = ''
  
  switch (type) {
    case 'bold':
      formattedText = `**${selectedText}**`
      break
    case 'italic':
      formattedText = `*${selectedText}*`
      break
    case 'strike':
      formattedText = `~~${selectedText}~~`
      break
    case 'ul':
      formattedText = `- ${selectedText}`
      break
    case 'ol':
      formattedText = `1. ${selectedText}`
      break
  }
  
  currentTask.value.content = 
    textarea.value.substring(0, startPos) + 
    formattedText + 
    textarea.value.substring(endPos)
  
  // 恢复光标位置
  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(
      startPos + formattedText.length,
      startPos + formattedText.length
    )
  }, 0)
}

// 解析格式化内容
const formatContent = (content) => {
  if (!content) return ''
  
  // 解析粗体 **text**
  content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  
  // 解析斜体 *text*
  content = content.replace(/\*(.*?)\*/g, '<em>$1</em>')
  
  // 解析划线 ~~text~~
  content = content.replace(/~~(.*?)~~/g, '<s>$1</s>')
  
  // 解析无序列表
  content = content.replace(/^- (.*)/gm, '<li>• $1</li>')
  
  // 解析有序列表
  content = content.replace(/^1\. (.*)/gm, '<li>1. $1</li>')
  
  // 包装列表
  content = content.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>')
  
  // 解析换行
  content = content.replace(/\n/g, '<br>')
  
  return content
}

// 切换任务完成状态（通过拖拽）
const toggleTaskCompletion = (task) => {
  const index = tasks.value.findIndex(t => t.id === task.id)
  if (index !== -1) {
    tasks.value.splice(index, 1)
    completedTasks.value.push(task)
  } else {
    const completedIndex = completedTasks.value.findIndex(t => t.id === task.id)
    if (completedIndex !== -1) {
      completedTasks.value.splice(completedIndex, 1)
      tasks.value.push(task)
    }
  }
}

// 组件挂载时加载本地存储的任务
onMounted(() => {
  const savedTasks = localStorage.getItem('tasks')
  const savedCompletedTasks = localStorage.getItem('completedTasks')
  
  if (savedTasks) tasks.value = JSON.parse(savedTasks)
  if (savedCompletedTasks) completedTasks.value = JSON.parse(savedCompletedTasks)
})

// 监听任务变化，保存到本地存储
const saveToLocalStorage = () => {
  localStorage.setItem('tasks', JSON.stringify(tasks.value))
  localStorage.setItem('completedTasks', JSON.stringify(completedTasks.value))
}

// 监听任务数组变化
tasks.value = new Proxy(tasks.value, {
  set(target, prop, value) {
    target[prop] = value
    saveToLocalStorage()
    return true
  }
})

completedTasks.value = new Proxy(completedTasks.value, {
  set(target, prop, value) {
    target[prop] = value
    saveToLocalStorage()
    return true
  }
})
</script>

<template>
  <div class="app-container">
    <h1 class="app-title">任务试管 🧪</h1>
    
    <!-- 待完成任务试管 -->
    <div class="tube-container">
      <div class="tube-label">待完成任务</div>
      <div class="tube pending-tube">
        <Draggable
          v-model="tasks"
          @end="handleDragEnd"
          item-key="id"
          class="task-list"
          ghost-class="ghost"
        >
          <template #item="{ element: task }">
            <div
        class="task-ball"
        :style="{ backgroundColor: `hsl(${Math.random() * 360}, 70%, 80%)` }"
        @click="showTooltip(task, $event)"
        @dblclick="openEditModal(task)"
        @mouseleave="hideTooltip"
        
        :title="'双击编辑'"
      >
              {{ task.emoji }}
            </div>
          </template>
        </Draggable>
      </div>
    </div>
    
    <!-- 新建任务按钮 -->
    <div class="add-task-btn-container">
      <button
        class="add-task-btn"
        @click="openModal"
        :style="{ backgroundColor: `hsl(${Math.random() * 360}, 70%, 80%)` }"
      >
        {{ randomEmoji }}
      </button>
      <div class="add-task-label">点击添加新任务</div>
    </div>
    
    <!-- 已完成任务试管 -->
    <div class="tube-container">
      <div class="tube-label">已完成任务</div>
      <div class="tube completed-tube">
        <Draggable
          v-model="completedTasks"
          @end="handleDragEnd"
          item-key="id"
          class="task-list"
          ghost-class="ghost"
        >
          <template #item="{ element: task }">
            <div
        class="task-ball completed"
        :style="{ backgroundColor: `hsl(${Math.random() * 360}, 70%, 80%)` }"
        @click="showTooltip(task, $event)"
        @dblclick="openEditModal(task)"
        @mouseleave="hideTooltip"
        
        :title="'双击编辑'"
      >
              {{ task.emoji }}
            </div>
          </template>
        </Draggable>
      </div>
    </div>
    
    <!-- 任务详情工具提示 -->
    <div
      v-if="tooltipVisible && tooltipTask"
      class="tooltip"
      :style="{ left: `${tooltipPosition.x}px`, top: `${tooltipPosition.y}px` }"
    >
      <div class="tooltip-title">{{ tooltipTask.title }}</div>
      <div class="tooltip-content" v-html="formatContent(tooltipTask.content)"></div>
      <div class="tooltip-date">创建于: {{ formatDate(tooltipTask.createdAt) }}</div>
    </div>
    
    <!-- 新建/编辑任务模态框 -->
    <div v-if="showModal || showEditModal" class="modal-overlay" @click.self="showModal = false; showEditModal = false">
      <div class="modal">
        <div class="modal-header">
          <h2>{{ showEditModal ? '编辑任务' : '新建任务' }}</h2>
          <button class="close-btn" @click="showModal = false; showEditModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="task-title">任务标题</label>
            <input
              id="task-title"
              type="text"
              v-model="currentTask.title"
              placeholder="输入任务标题"
              class="form-control"
            />
          </div>
          <div class="form-group">
            <label for="task-content">任务内容</label>
            <div class="editor-toolbar">
              <button 
                class="toolbar-btn" 
                @click="formatText('bold')"
                title="粗体 (Ctrl+B)"
              >
                <strong>B</strong>
              </button>
              <button 
                class="toolbar-btn" 
                @click="formatText('italic')"
                title="斜体 (Ctrl+I)"
              >
                <em>I</em>
              </button>
              <button 
                class="toolbar-btn" 
                @click="formatText('strike')"
                title="划线 (Ctrl+S)"
              >
                <s>S</s>
              </button>
              <button 
                class="toolbar-btn" 
                @click="formatText('ul')"
                title="无序列表"
              >
                • 列表
              </button>
              <button 
                class="toolbar-btn" 
                @click="formatText('ol')"
                title="有序列表"
              >
                1. 列表
              </button>
            </div>
            <textarea
              id="task-content"
              v-model="currentTask.content"
              placeholder="输入任务内容，支持多行文本..."
              class="form-control editor-textarea"
              rows="6"
              @keydown.ctrl.b="formatText('bold', $event)"
              @keydown.ctrl.i="formatText('italic', $event)"
              @keydown.ctrl.s="formatText('strike', $event)"
            ></textarea>
            <div class="editor-hint">
              支持快捷键：Ctrl+B(粗体)、Ctrl+I(斜体)、Ctrl+S(划线)
            </div>
          </div>
          <div class="form-group">
            <label>创建时间</label>
            <div class="created-at">{{ formatDate(currentTask.createdAt) }}</div>
          </div>
          <div class="form-group">
            <label>表情</label>
            <div class="emoji-selector">
              <span
                v-for="emoji in emojis"
                :key="emoji"
                class="emoji-option"
                :class="{ selected: currentTask.emoji === emoji }"
                @click="currentTask.emoji = emoji"
              >
                {{ emoji }}
              </span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showModal = false; showEditModal = false">取消</button>
          <button class="btn btn-primary" @click="saveTask" :disabled="!currentTask.title.trim()">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.app-title {
  color: white;
  font-size: 2.5rem;
  margin-bottom: 30px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.tube-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40px;
}

.tube-label {
  color: white;
  font-size: 1.2rem;
  margin-bottom: 10px;
  font-weight: bold;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.tube {
  width: 80px;
  height: 300px;
  border: 4px solid white;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  padding: 10px;
  gap: 5px;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.tube::-webkit-scrollbar {
  width: 6px;
}

.tube::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.tube::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.5);
  border-radius: 3px;
}

.task-list {
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 5px;
  width: 100%;
}

.task-ball {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  cursor: grab;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  user-select: none;
}

.task-ball:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.task-ball:active {
  cursor: grabbing;
  transform: scale(1.05);
}

.task-ball.completed {
  opacity: 0.7;
  text-decoration: line-through;
}

.ghost {
  opacity: 0.5;
  transform: scale(1.1);
}

.add-task-btn-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 20px 0;
}

.add-task-btn {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  border: none;
  font-size: 32px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  margin-bottom: 10px;
}

.add-task-btn:hover {
  transform: scale(1.1) rotate(10deg);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
}

.add-task-label {
  color: white;
  font-size: 0.9rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.tooltip {
  position: fixed;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 12px;
  border-radius: 8px;
  z-index: 1000;
  max-width: 300px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  pointer-events: none;
  animation: fadeIn 0.3s ease;
}

.tooltip-title {
  font-weight: bold;
  margin-bottom: 6px;
  font-size: 1.1rem;
}

.tooltip-content {
  margin-bottom: 6px;
  line-height: 1.4;
  white-space: pre-wrap;
}

.tooltip-date {
  font-size: 0.8rem;
  opacity: 0.8;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

.modal {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h2 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #f5f5f5;
  color: #333;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
  color: #333;
}

.form-control {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.editor-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.toolbar-btn {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar-btn:hover {
  background: #f5f5f5;
  border-color: #667eea;
}

.toolbar-btn:active {
  transform: translateY(1px);
}

.editor-textarea {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  resize: vertical;
}

.editor-hint {
  font-size: 0.8rem;
  color: #666;
  margin-top: 5px;
  font-style: italic;
}

/* 格式化内容样式 */
.tooltip-content strong {
  font-weight: bold;
}

.tooltip-content em {
  font-style: italic;
}

.tooltip-content s {
  text-decoration: line-through;
}

.tooltip-content ul {
  margin: 10px 0;
  padding-left: 20px;
}

.tooltip-content li {
  margin: 5px 0;
}

.created-at {
  padding: 12px;
  background: #f5f5f5;
  border-radius: 6px;
  font-family: 'Courier New', monospace;
  color: #666;
}

.emoji-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.emoji-option {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.emoji-option:hover {
  transform: scale(1.1);
  border-color: #667eea;
}

.emoji-option.selected {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #eee;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.btn-secondary {
  background: #f5f5f5;
  color: #333;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #5568d3;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-title {
    font-size: 2rem;
  }
  
  .tube {
    width: 60px;
    height: 250px;
  }
  
  .task-ball {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }
  
  .add-task-btn {
    width: 60px;
    height: 60px;
    font-size: 28px;
  }
  
  .modal {
    width: 95%;
    margin: 20px;
  }
}
</style>