import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_BASE_URL}/token/refresh/`, {
          refresh: refreshToken
        });
        
        localStorage.setItem('access_token', response.data.access);
        api.defaults.headers.common['Authorization'] = `Bearer ${response.data.access}`;
        originalRequest.headers['Authorization'] = `Bearer ${response.data.access}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        // Redirect to login if refresh fails
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  signup: (data) => api.post('/signup/', data),
  login: (data) => api.post('/login/', data),
  logout: (data) => api.post('/logout/', data),
};

// ToDo APIs
export const todoAPI = {
  getTodoLists: (status = null) => {
    const params = status ? { status } : {};
    return api.get('/todolist/', { params });
  },
  getCompletedTodoLists: () => api.get('/todolist/completed/'),
  getTodoList: (id) => api.get(`/todolist/${id}/`),
  createTodoList: (data) => api.post('/todolist/', data),
  updateTodoList: (id, data) => api.put(`/todolist/${id}/`, data),
  deleteTodoList: (id) => api.delete(`/todolist/${id}/`),
  
  // Task APIs
  getTasks: (todoListId) => api.get(`/todolist/${todoListId}/tasks/`),
  createTask: (todoListId, data) => api.post(`/todolist/${todoListId}/tasks/`, data),
  updateTask: (todoListId, taskId, data) => api.put(`/todolist/${todoListId}/tasks/${taskId}/`, data),
  deleteTask: (todoListId, taskId) => api.delete(`/todolist/${todoListId}/tasks/${taskId}/`),
  markAllTasksComplete: (todoListId) => api.post(`/todolist/${todoListId}/complete-all/`),
};

export default api;
