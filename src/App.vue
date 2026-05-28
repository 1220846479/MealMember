<template>
  <div class="app-container">
    <aside class="sidebar">
      <div class="logo-wrapper">
        <div class="logo">餐饮点餐系统</div>
      </div>
      <nav class="menu-wrapper">
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical-demo"
          mode="vertical"
          @select="handleMenuSelect"
        >
          <el-menu-item index="dashboard">
            <el-icon><HomeFilled /></el-icon>
            <span>数据控制台</span>
          </el-menu-item>
          <el-menu-item index="members">
            <el-icon><UserFilled /></el-icon>
            <span>会员管理</span>
          </el-menu-item>
          <el-menu-item index="foods">
            <el-icon><ShoppingCart /></el-icon>
            <span>菜品管理</span>
          </el-menu-item>
          <el-menu-item index="tables">
            <el-icon><MapPin /></el-icon>
            <span>桌台管理</span>
          </el-menu-item>
          <el-menu-item index="orders">
            <el-icon><Ticket /></el-icon>
            <span>订单管理</span>
          </el-menu-item>
          <el-menu-item index="logs">
            <el-icon><Clock /></el-icon>
            <span>流水管理</span>
          </el-menu-item>
          <el-menu-item index="marketing">
            <el-icon><Wallet /></el-icon>
            <span>充值管理</span>
          </el-menu-item>
          <el-menu-item index="activity">
            <el-icon><Bell /></el-icon>
            <span>活动公告</span>
          </el-menu-item>
          <el-menu-item index="home-config">
            <el-icon><Setting /></el-icon>
            <span>首页配置</span>
          </el-menu-item>
          <el-menu-item index="recommend">
            <el-icon><Star /></el-icon>
            <span>首页推荐</span>
          </el-menu-item>
          <el-menu-item index="system">
            <el-icon><Settings /></el-icon>
            <span>系统权限</span>
          </el-menu-item>
        </el-menu>
      </nav>
    </aside>
    <main class="main-content">
      <header class="header">
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-avatar size="small" class="user-avatar">管</el-avatar>
              <span class="user-name">管理员</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>
      <div class="content-wrapper">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'

const router = useRouter()
const activeMenu = ref('dashboard')

const handleMenuSelect = (key) => {
  activeMenu.value = key
  router.push(`/${key}`)
}

const handleCommand = (command) => {
  if (command === 'logout') {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    ElMessage.success('已退出登录')
    router.push('/login')
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  font-family: 'PingFang SC', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.app-container {
  display: flex;
  height: 100vh;
  min-height: 100%;
}

.sidebar {
  flex-shrink: 0;
  width: 200px;
  background: linear-gradient(180deg, #2c3e50 0%, #1a252f 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.logo-wrapper {
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  font-size: 18px;
  font-weight: 600;
  text-align: center;
  letter-spacing: 2px;
}

.menu-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 10px 0;
}

.el-menu-vertical-demo {
  border-right: none;
}

.el-menu {
  background: transparent;
}

.el-menu-item {
  color: rgba(255, 255, 255, 0.85);
  height: 56px;
  line-height: 56px;
  font-size: 14px;
  margin: 4px 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.el-menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.el-menu-item.is-active {
  background: linear-gradient(135deg, #1abc9c 0%, #16a085 100%);
  color: #fff;
  box-shadow: 0 4px 12px rgba(26, 188, 156, 0.3);
}

.el-menu-item i {
  font-size: 18px;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
  overflow: hidden;
}

.header {
  flex-shrink: 0;
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e8ecf0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background 0.3s ease;
}

.user-info:hover {
  background: #f5f7fa;
}

.user-avatar {
  margin-right: 8px;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.content-wrapper {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

@media screen and (max-width: 768px) {
  .sidebar {
    width: 64px;
  }
  
  .logo {
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .el-menu-item span {
    display: none;
  }
}
</style>