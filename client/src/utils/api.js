import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('finlit-auth');
    if (token) {
      try {
        const authData = JSON.parse(token);
        if (authData.state?.token) {
          config.headers.Authorization = `Bearer ${authData.state.token}`;
        }
      } catch (error) {
        console.error('Error parsing auth token:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;

    // Handle different error status codes
    if (response) {
      switch (response.status) {
        case 401:
          // Unauthorized - redirect to login
          localStorage.removeItem('finlit-auth');
          window.location.href = '/login';
          toast.error('Сессия истекла. Войдите заново.');
          break;
        
        case 403:
          toast.error('Недостаточно прав для выполнения действия');
          break;
        
        case 404:
          toast.error('Ресурс не найден');
          break;
        
        case 429:
          toast.error('Слишком много запросов. Попробуйте позже.');
          break;
        
        case 500:
        case 502:
        case 503:
          toast.error('Ошибка сервера. Попробуйте позже.');
          break;
        
        default:
          const errorMessage = response.data?.message || 'Произошла ошибка';
          toast.error(errorMessage);
      }
    } else if (error.request) {
      // Network error
      toast.error('Ошибка сети. Проверьте подключение к интернету.');
    } else {
      // Other error
      toast.error('Произошла неожиданная ошибка');
    }

    return Promise.reject(error);
  }
);

export default api;




