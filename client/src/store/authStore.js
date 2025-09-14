import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      // Auth actions
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/login', credentials);
          const { user, token } = response.data;
          
          set({ 
            user, 
            token, 
            isLoading: false,
            error: null 
          });
          
          // Set token for future requests
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          return { success: true };
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Ошибка входа';
          set({ 
            error: errorMessage, 
            isLoading: false 
          });
          return { success: false, error: errorMessage };
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/register', userData);
          const { user, token } = response.data;
          
          set({ 
            user, 
            token, 
            isLoading: false,
            error: null 
          });
          
          // Set token for future requests
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          return { success: true };
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Ошибка регистрации';
          set({ 
            error: errorMessage, 
            isLoading: false 
          });
          return { success: false, error: errorMessage };
        }
      },

      logout: () => {
        set({ 
          user: null, 
          token: null, 
          error: null 
        });
        
        // Remove token from API headers
        delete api.defaults.headers.common['Authorization'];
      },

      updateUser: (userData) => {
        set(state => ({
          user: { ...state.user, ...userData }
        }));
      },

      clearError: () => {
        set({ error: null });
      },

      // Initialize auth from storage
      initializeAuth: () => {
        const { token } = get();
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          // Optionally verify token is still valid
          get().verifyToken();
        }
      },

      verifyToken: async () => {
        const { token } = get();
        if (!token) return;

        try {
          const response = await api.get('/auth/me');
          set({ user: response.data });
        } catch (error) {
          // Token is invalid, logout
          get().logout();
        }
      },
    }),
    {
      name: 'finlit-auth',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token 
      }),
    }
  )
);

export { useAuthStore };




