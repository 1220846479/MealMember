import { getConfig, saveConfig as saveLocalConfig, defaultConfig } from './config.js';

// 云开发环境配置
const CLOUD_CONFIG = {
  // 请替换为你的云环境HTTP访问地址
  // 格式: https://你的环境ID.tcb.qcloud.la
  baseURL: '', 
  
  // 是否使用本地模拟（开发调试用）
  useMock: true,
  
  // 本地存储的配置
  localStorageKey: 'admin_config'
};

// HTTP请求封装
class HttpClient {
  constructor() {
    this.baseURL = CLOUD_CONFIG.baseURL;
  }
  
  async request(action, data = {}) {
    console.log(`[Admin API] 调用: ${action}`, data);
    
    // 如果使用本地模拟模式
    if (CLOUD_CONFIG.useMock) {
      console.log('[Admin API] 使用本地模拟模式');
      return this.mockRequest(action, data);
    }
    
    try {
      const response = await fetch(`${this.baseURL}/admin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action,
          ...data
        })
      });
      
      const result = await response.json();
      console.log(`[Admin API] 响应:`, result);
      return result;
    } catch (e) {
      console.error('[Admin API] 请求失败:', e);
      // 请求失败时降级到本地模拟
      console.log('[Admin API] 降级到本地模拟');
      return this.mockRequest(action, data);
    }
  }
  
  async mockRequest(action, data) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    switch(action) {
      // ============ 首页配置 ============
      case 'getHomeConfig':
        return {
          success: true,
          data: getConfig()
        };
        
      case 'saveHomeConfig':
        saveLocalConfig(data.config);
        return {
          success: true,
          message: '保存成功',
          data: data.config
        };
        
      // ============ 其他操作返回本地存储或默认数据 ============
      default:
        return {
          success: true,
          data: []
        };
    }
  }
}

const httpClient = new HttpClient();

// 导出API
export const adminApi = {
  // ============ 首页配置 ============
  async getHomeConfig() {
    return await httpClient.request('getHomeConfig');
  },
  
  async saveHomeConfig(config) {
    return await httpClient.request('saveHomeConfig', { config });
  },
  
  // ============ 菜品管理 ============
  async getFoods(params = {}) {
    return await httpClient.request('getFoods', params);
  },
  
  async getFood(id) {
    return await httpClient.request('getFood', { id });
  },
  
  async addFood(data) {
    return await httpClient.request('addFood', { data });
  },
  
  async updateFood(id, data) {
    return await httpClient.request('updateFood', { id, data });
  },
  
  async deleteFood(id) {
    return await httpClient.request('deleteFood', { id });
  },
  
  async toggleFoodStatus(id) {
    return await httpClient.request('toggleFoodStatus', { id });
  },
  
  // ============ 会员管理 ============
  async getMembers(params = {}) {
    return await httpClient.request('getMembers', params);
  },
  
  async getMemberDetail(id) {
    return await httpClient.request('getMemberDetail', { id });
  },
  
  async updateMember(id, data) {
    return await httpClient.request('updateMember', { id, data });
  },
  
  async adjustMemberBalance(id, amount, remark) {
    return await httpClient.request('adjustMemberBalance', { id, amount, remark });
  },
  
  // ============ 订单管理 ============
  async getOrders(params = {}) {
    return await httpClient.request('getOrders', params);
  },
  
  async getOrderDetail(id) {
    return await httpClient.request('getOrderDetail', { id });
  },
  
  async updateOrderStatus(id, status) {
    return await httpClient.request('updateOrderStatus', { id, status });
  },
  
  // ============ 交易流水 ============
  async getTransactions(params = {}) {
    return await httpClient.request('getTransactions', params);
  },
  
  async getTransactionStats() {
    return await httpClient.request('getTransactionStats');
  },
  
  // ============ 充值记录 ============
  async getRechargeRecords(params = {}) {
    return await httpClient.request('getRechargeRecords', params);
  },
  
  // ============ 管理员登录 ============
  async adminLogin(username, password) {
    return await httpClient.request('adminLogin', { username, password });
  },
  
  // ============ 数据看板 ============
  async getDashboardStats() {
    return await httpClient.request('getDashboardStats');
  },
  
  // ============ 配置工具 ============
  setConfig(config) {
    CLOUD_CONFIG.baseURL = config.baseURL || '';
    CLOUD_CONFIG.useMock = config.useMock !== false;
    console.log('[Admin API] 配置已更新:', CLOUD_CONFIG);
  },
  
  getConfig() {
    return { ...CLOUD_CONFIG };
  }
};
