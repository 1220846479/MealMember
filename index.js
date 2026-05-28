const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async function(event, context) {
  console.log('=== Admin云函数开始 ===', event);
  
  let requestData;
  
  try {
    // 处理HTTP请求的body解析
    if (event.body) {
      requestData = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } else if (event.queryStringParameters) {
      requestData = event.queryStringParameters;
    } else {
      requestData = event;
    }
  } catch (e) {
    console.error('解析请求数据失败:', e);
    requestData = event;
  }
  
  const { action, ...params } = requestData;
  
  console.log('解析后的请求:', { action, params });
  
  try {
    let result;
    
    switch(action) {
      // ============ 首页配置 ============
      case 'getHomeConfig':
        result = await getHomeConfig();
        break;
        
      case 'saveHomeConfig':
        result = await saveHomeConfig(params.config);
        break;
        
      // ============ 菜品管理 ============
      case 'getFoods':
        result = await getFoods(params);
        break;
        
      case 'getFood':
        result = await getFood(params.id);
        break;
        
      case 'addFood':
        result = await addFood(params.data);
        break;
        
      case 'updateFood':
        result = await updateFood(params.id, params.data);
        break;
        
      case 'deleteFood':
        result = await deleteFood(params.id);
        break;
        
      case 'toggleFoodStatus':
        result = await toggleFoodStatus(params.id);
        break;
        
      // ============ 会员管理 ============
      case 'getMembers':
        result = await getMembers(params);
        break;
        
      case 'getMemberDetail':
        result = await getMemberDetail(params.id);
        break;
        
      case 'updateMember':
        result = await updateMember(params.id, params.data);
        break;
        
      case 'adjustMemberBalance':
        result = await adjustMemberBalance(params.id, params.amount, params.remark);
        break;
        
      // ============ 订单管理 ============
      case 'getOrders':
        result = await getOrders(params);
        break;
        
      case 'getOrderDetail':
        result = await getOrderDetail(params.id);
        break;
        
      case 'updateOrderStatus':
        result = await updateOrderStatus(params.id, params.status);
        break;
        
      // ============ 交易流水 ============
      case 'getTransactions':
        result = await getTransactions(params);
        break;
        
      case 'getTransactionStats':
        result = await getTransactionStats();
        break;
        
      // ============ 充值记录 ============
      case 'getRechargeRecords':
        result = await getRechargeRecords(params);
        break;
        
      // ============ 管理员登录 ============
      case 'adminLogin':
        result = await adminLogin(params.username, params.password);
        break;
        
      // ============ 数据看板 ============
      case 'getDashboardStats':
        result = await getDashboardStats();
        break;
        
      default:
        result = {
          success: false,
          message: '不支持的操作: ' + action
        };
    }
    
    console.log('=== Admin云函数执行完成 ===', result);
    return result;
    
  } catch (e) {
    console.error('=== Admin云函数执行错误 ===', e);
    return {
      success: false,
      message: '操作失败: ' + e.message,
      error: e.message
    };
  }
};

// ============ 首页配置相关函数 ============
async function getHomeConfig() {
  console.log('获取首页配置');
  
  const result = await db.collection('home_config')
    .where({
      status: 'active'
    })
    .orderBy('updateTime', 'desc')
    .limit(1)
    .get();
    
  if (result.data && result.data.length > 0) {
    return {
      success: true,
      data: result.data[0].config
    };
  } else {
    // 返回默认配置
    return {
      success: true,
      data: {
        banners: [],
        recommendFoods: [],
        activities: []
      }
    };
  }
}

async function saveHomeConfig(config) {
  console.log('保存首页配置:', config);
  
  const now = new Date();
  
  // 先查询是否有现有配置
  const existing = await db.collection('home_config')
    .where({
      status: 'active'
    })
    .limit(1)
    .get();
    
  if (existing.data && existing.data.length > 0) {
    // 更新现有配置
    await db.collection('home_config').doc(existing.data[0]._id).update({
      data: {
        config,
        updateTime: now
      }
    });
  } else {
    // 创建新配置
    await db.collection('home_config').add({
      data: {
        config,
        status: 'active',
        createTime: now,
        updateTime: now
      }
    });
  }
  
  return {
    success: true,
    message: '保存成功',
    data: config
  };
}

// ============ 菜品管理相关函数 ============
async function getFoods(params = {}) {
  console.log('获取菜品列表:', params);
  
  let query = db.collection('foods');
  
  if (params.category) {
    query = query.where({
      category: params.category
    });
  }
  
  if (params.status) {
    query = query.where({
      status: params.status
    });
  }
  
  const result = await query
    .orderBy('createTime', 'desc')
    .get();
    
  return {
    success: true,
    data: result.data || []
  };
}

async function getFood(id) {
  console.log('获取菜品详情:', id);
  
  const result = await db.collection('foods').doc(id).get();
  
  if (result.data) {
    return {
      success: true,
      data: result.data
    };
  } else {
    return {
      success: false,
      message: '菜品不存在'
    };
  }
}

async function addFood(data) {
  console.log('添加菜品:', data);
  
  const now = new Date();
  const newFood = {
    ...data,
    status: data.status || 'active',
    sales: 0,
    createTime: now,
    updateTime: now
  };
  
  const result = await db.collection('foods').add({
    data: newFood
  });
  
  return {
    success: true,
    message: '添加成功',
    data: {
      _id: result._id,
      ...newFood
    }
  };
}

async function updateFood(id, data) {
  console.log('更新菜品:', id, data);
  
  const now = new Date();
  await db.collection('foods').doc(id).update({
    data: {
      ...data,
      updateTime: now
    }
  });
  
  return {
    success: true,
    message: '更新成功'
  };
}

async function deleteFood(id) {
  console.log('删除菜品:', id);
  
  await db.collection('foods').doc(id).remove();
  
  return {
    success: true,
    message: '删除成功'
  };
}

async function toggleFoodStatus(id) {
  console.log('切换菜品状态:', id);
  
  const doc = await db.collection('foods').doc(id).get();
  if (!doc.data) {
    return {
      success: false,
      message: '菜品不存在'
    };
  }
  
  const newStatus = doc.data.status === 'active' ? 'inactive' : 'active';
  
  await db.collection('foods').doc(id).update({
    data: {
      status: newStatus,
      updateTime: new Date()
    }
  });
  
  return {
    success: true,
    message: '状态更新成功',
    data: {
      status: newStatus
    }
  };
}

// ============ 会员管理相关函数 ============
async function getMembers(params = {}) {
  console.log('获取会员列表:', params);
  
  let query = db.collection('users');
  
  if (params.keyword) {
    // 简单的关键词搜索
    const regex = new RegExp(params.keyword);
    // 云数据库不支持复杂的正则搜索，这里简化处理
  }
  
  const result = await query
    .orderBy('createTime', 'desc')
    .limit(100)
    .get();
    
  return {
    success: true,
    data: result.data || []
  };
}

async function getMemberDetail(id) {
  console.log('获取会员详情:', id);
  
  const result = await db.collection('users').doc(id).get();
  
  if (result.data) {
    return {
      success: true,
      data: result.data
    };
  } else {
    return {
      success: false,
      message: '会员不存在'
    };
  }
}

async function updateMember(id, data) {
  console.log('更新会员:', id, data);
  
  const now = new Date();
  await db.collection('users').doc(id).update({
    data: {
      ...data,
      updateTime: now
    }
  });
  
  return {
    success: true,
    message: '更新成功'
  };
}

async function adjustMemberBalance(id, amount, remark) {
  console.log('调整会员余额:', id, amount, remark);
  
  const userDoc = await db.collection('users').doc(id).get();
  if (!userDoc.data) {
    return {
      success: false,
      message: '会员不存在'
    };
  }
  
  const currentBalance = userDoc.data.balance || 0;
  const newBalance = currentBalance + amount;
  
  const now = new Date();
  
  // 更新用户余额
  await db.collection('users').doc(id).update({
    data: {
      balance: newBalance,
      updateTime: now
    }
  });
  
  // 记录交易流水
  await db.collection('transactions').add({
    data: {
      userId: id,
      type: amount > 0 ? 'recharge' : 'refund',
      amount: Math.abs(amount),
      balanceBefore: currentBalance,
      balanceAfter: newBalance,
      remark: remark || '管理员调整余额',
      status: 'success',
      createTime: now
    }
  });
  
  return {
    success: true,
    message: '余额调整成功',
    data: {
      newBalance
    }
  };
}

// ============ 订单管理相关函数 ============
async function getOrders(params = {}) {
  console.log('获取订单列表:', params);
  
  let query = db.collection('orders');
  
  if (params.status) {
    query = query.where({
      status: params.status
    });
  }
  
  const result = await query
    .orderBy('createTime', 'desc')
    .limit(100)
    .get();
    
  return {
    success: true,
    data: result.data || []
  };
}

async function getOrderDetail(id) {
  console.log('获取订单详情:', id);
  
  const result = await db.collection('orders').doc(id).get();
  
  if (result.data) {
    return {
      success: true,
      data: result.data
    };
  } else {
    return {
      success: false,
      message: '订单不存在'
    };
  }
}

async function updateOrderStatus(id, status) {
  console.log('更新订单状态:', id, status);
  
  await db.collection('orders').doc(id).update({
    data: {
      status,
      updateTime: new Date()
    }
  });
  
  return {
    success: true,
    message: '订单状态更新成功'
  };
}

// ============ 交易流水相关函数 ============
async function getTransactions(params = {}) {
  console.log('获取交易流水:', params);
  
  let query = db.collection('transactions');
  
  if (params.type) {
    query = query.where({
      type: params.type
    });
  }
  
  const result = await query
    .orderBy('createTime', 'desc')
    .limit(100)
    .get();
    
  return {
    success: true,
    data: result.data || []
  };
}

async function getTransactionStats() {
  console.log('获取交易统计');
  
  // 获取所有成功的交易记录
  const result = await db.collection('transactions')
    .where({
      status: 'success'
    })
    .get();
    
  let totalIncome = 0;
  let totalExpense = 0;
  let totalCount = 0;
  
  if (result.data) {
    totalCount = result.data.length;
    result.data.forEach(tx => {
      if (tx.type === 'recharge') {
        totalIncome += tx.amount || 0;
      } else if (tx.type === 'order') {
        totalExpense += tx.amount || 0;
      }
    });
  }
  
  return {
    success: true,
    data: {
      totalIncome,
      totalExpense,
      totalCount
    }
  };
}

// ============ 充值记录相关函数 ============
async function getRechargeRecords(params = {}) {
  console.log('获取充值记录:', params);
  
  const result = await db.collection('recharge_records')
    .orderBy('createTime', 'desc')
    .limit(100)
    .get();
    
  return {
    success: true,
    data: result.data || []
  };
}

// ============ 管理员登录 ============
async function adminLogin(username, password) {
  console.log('管理员登录:', username);
  
  const result = await db.collection('admins')
    .where({
      username,
      password
    })
    .limit(1)
    .get();
    
  if (result.data && result.data.length > 0) {
    const admin = result.data[0];
    return {
      success: true,
      message: '登录成功',
      data: {
        id: admin._id,
        username: admin.username,
        name: admin.name,
        role: admin.role
      }
    };
  } else {
    return {
      success: false,
      message: '用户名或密码错误'
    };
  }
}

// ============ 数据看板 ============
async function getDashboardStats() {
  console.log('获取看板数据');
  
  // 获取订单统计
  const ordersResult = await db.collection('orders').limit(1000).get();
  let totalOrders = 0;
  let todayOrders = 0;
  let totalRevenue = 0;
  let todayRevenue = 0;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (ordersResult.data) {
    totalOrders = ordersResult.data.length;
    ordersResult.data.forEach(order => {
      totalRevenue += order.totalAmount || 0;
      
      const orderTime = new Date(order.createTime);
      if (orderTime >= today) {
        todayOrders++;
        todayRevenue += order.totalAmount || 0;
      }
    });
  }
  
  // 获取会员统计
  const membersResult = await db.collection('users').count();
  const totalMembers = membersResult.total || 0;
  
  // 获取菜品统计
  const foodsResult = await db.collection('foods').count();
  const totalFoods = foodsResult.total || 0;
  
  return {
    success: true,
    data: {
      totalOrders,
      todayOrders,
      totalRevenue,
      todayRevenue,
      totalMembers,
      totalFoods
    }
  };
}
