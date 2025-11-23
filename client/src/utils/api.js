
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function apiCall(endpoint, options = {}) {
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${API_BASE}${endpoint}`;
    console.log('API Call:', url, options.method || 'GET');
    
    const response = await fetch(url, {
      ...options,
      headers
    });

    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Server returned non-JSON response');
    }

    const data = await response.json();
    
    if (!response.ok) {
      return { 
        success: false, 
        message: data.message || 'Something went wrong',
        data: data
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error('API Error:', error);
    return { 
      success: false, 
      message: error.message 
    };
  }
}

export const authAPI = {
  login: (email, password) => 
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  signup: (userData) => 
    apiCall('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData)
    })
};

export const configAPI = {
  getAdminAccountDetails: () => 
    apiCall('/admin/account-details')
};

export const userAPI = {
  getDashboard: () => 
    apiCall('/users/dashboard'),

  watchVideo: (videoId) => 
    apiCall('/users/watch-video', {
      method: 'POST',
      body: JSON.stringify({ videoId })
    }),

  completeTask: (taskId) => 
    apiCall('/users/complete-task', {
      method: 'POST',
      body: JSON.stringify({ taskId })
    })
};

export const paymentAPI = {
  requestWithdrawal: (amount, method, accountType, bankName, accountNumber) => 
    apiCall('/users/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amount, method, accountType, bankName, accountNumber })
    }),

  getWithdrawalHistory: () => 
    apiCall('/users/withdrawals')
};

export const referralAPI = {
  getStats: () => 
    apiCall('/referrals/stats'),

  getReferralId: () => 
    apiCall('/referrals/id'),

  getHistory: () => 
    apiCall('/referrals/history')
};

export const adminAPI = {
  login: (email, password) => 
    apiCall('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  register: (fullName, email, password, secretKey) =>
    apiCall('/admin/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password, secretKey })
    }),

  getDashboardStats: () => 
    apiCall('/admin/stats'),

  getUsers: (page = 1, limit = 10, search = '') => 
    apiCall(`/admin/users?page=${page}&limit=${limit}&search=${search}`),

  updateUser: (userId, userData) => 
    apiCall(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    }),

  getWithdrawals: (page = 1, limit = 10, status = 'all', search = '') => 
    apiCall(`/admin/withdrawals?page=${page}&limit=${limit}&status=${status}&search=${search}`),

  processWithdrawal: (withdrawalId, status, adminNotes = '') => 
    apiCall('/admin/withdrawals/process', {
      method: 'POST',
      body: JSON.stringify({ withdrawalId, status, adminNotes })
    }),

  getVideos: () => 
    apiCall('/videos/admin/all'),

  createVideo: (videoData) => 
    apiCall('/videos/admin', {
      method: 'POST',
      body: JSON.stringify(videoData)
    }),

  updateVideo: (videoId, videoData) => 
    apiCall(`/videos/admin/${videoId}`, {
      method: 'PUT',
      body: JSON.stringify(videoData)
    }),

  deleteVideo: (videoId) => 
    apiCall(`/videos/admin/${videoId}`, {
      method: 'DELETE'
    }),

  getTasks: () => 
    apiCall('/tasks/admin/all'),

  createTask: (taskData) => 
    apiCall('/tasks/admin', {
      method: 'POST',
      body: JSON.stringify(taskData)
    }),

  updateTask: (taskId, taskData) => 
    apiCall(`/tasks/admin/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(taskData)
    }),

  deleteTask: (taskId) => 
    apiCall(`/tasks/admin/${taskId}`, {
      method: 'DELETE'
    }),

  getPendingApprovals: (page = 1, limit = 10) => 
    apiCall(`/admin/approvals?page=${page}&limit=${limit}`),

  approveUser: (userId) => 
    apiCall(`/admin/approvals/${userId}/approve`, {
      method: 'POST'
    }),

  rejectUser: (userId) => 
    apiCall(`/admin/approvals/${userId}/reject`, {
      method: 'POST'
    }),

  getAdminAccountDetails: () => 
    apiCall('/admin/account-details'),

  updateAdminAccountDetails: (details) => 
    apiCall('/admin/account-details', {
      method: 'PUT',
      body: JSON.stringify(details)
    })
};

export const videoAPI = {
  getAll: () => 
    apiCall('/videos')
};

export const taskAPI = {
  getAll: () => 
    apiCall('/tasks')
};

