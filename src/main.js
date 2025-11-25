import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

// 自定义长按指令
const vLongPress = { 
  mounted(el, binding) { 
    let pressTimer = null
    
    // 按下事件
    const startPress = () => { 
      pressTimer = setTimeout(() => { 
        binding.value() 
      }, 500) // 长按时间阈值：500ms
    }
    
    // 取消事件
    const cancelPress = () => { 
      if (pressTimer) { 
        clearTimeout(pressTimer)
        pressTimer = null
      }
    }
    
    // 添加事件监听
    el.addEventListener('mousedown', startPress)
    el.addEventListener('touchstart', startPress)
    
    // 取消长按的事件
    el.addEventListener('mouseup', cancelPress)
    el.addEventListener('mouseleave', cancelPress)
    el.addEventListener('touchend', cancelPress)
  }
}

const app = createApp(App)
app.directive('longpress', vLongPress)
app.mount('#app')
