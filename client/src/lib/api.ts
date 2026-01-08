/**
 * API Configuration
 * Centralized API endpoint management for easy production deployment
 */

// API Base URL - Change this for production
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// API Endpoints
export const API_ENDPOINTS = {
  // Base
  BASE: API_BASE_URL,
  API_V1: `${API_BASE_URL}/api/v1`,
  
  // Authentication
  AUTH: {
    REGISTER: `${API_BASE_URL}/api/v1/auth/register`,
    LOGIN: `${API_BASE_URL}/api/v1/auth/login`,
    VERIFY_OTP: `${API_BASE_URL}/api/v1/auth/verify-otp`,
    RESEND_OTP: `${API_BASE_URL}/api/v1/auth/resend-otp`,
    REFRESH: `${API_BASE_URL}/api/v1/auth/refresh`,
    LOGOUT: `${API_BASE_URL}/api/v1/auth/logout`,
  },
  
  // Users
  USERS: {
    ME: `${API_BASE_URL}/api/v1/users/me`,
    UPDATE: `${API_BASE_URL}/api/v1/users/me`,
    CHANGE_PASSWORD: `${API_BASE_URL}/api/v1/users/me/password`,
    DELETE: `${API_BASE_URL}/api/v1/users/me`,
  },
  
  // Resumes
  RESUMES: {
    LIST: `${API_BASE_URL}/api/v1/resumes`,
    CREATE: `${API_BASE_URL}/api/v1/resumes`,
    GET: (id: string) => `${API_BASE_URL}/api/v1/resumes/${id}`,
    UPDATE: (id: string) => `${API_BASE_URL}/api/v1/resumes/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/api/v1/resumes/${id}`,
  },
  
  // Applications
  APPLICATIONS: {
    LIST: `${API_BASE_URL}/api/v1/applications`,
    CREATE: `${API_BASE_URL}/api/v1/applications`,
    GET: (id: string) => `${API_BASE_URL}/api/v1/applications/${id}`,
    UPDATE: (id: string) => `${API_BASE_URL}/api/v1/applications/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/api/v1/applications/${id}`,
  },
  
  // RAG/AI Features
  RAG: {
    GENERATE_RESUME: `${API_BASE_URL}/api/v1/rag/generate-resume`,
    ANALYZE_MATCH: `${API_BASE_URL}/api/v1/rag/analyze-match`,
    INTERVIEW_QUESTIONS: `${API_BASE_URL}/api/v1/rag/interview-questions`,
  },
  
  // Health
  HEALTH: `${API_BASE_URL}/health`,
};

// API Client with authentication
export class APIClient {
  private static getAuthHeader(): HeadersInit {
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  
  static async request<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers = {
      'Content-Type': 'application/json',
      ...this.getAuthHeader(),
      ...options.headers,
    };
    
    const response = await fetch(url, {
      ...options,
      headers,
    });
    
    if (response.status === 401) {
      handleUnauthorized();
      throw new Error('Session expired. Please login again.');
    }
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: 'An error occurred'
      }));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }
    
    return response.json();
  }
  
  static async get<T>(url: string): Promise<T> {
    return this.request<T>(url, { method: 'GET' });
  }
  
  static async post<T>(url: string, data: any): Promise<T> {
    return this.request<T>(url, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  
  static async put<T>(url: string, data: any): Promise<T> {
    return this.request<T>(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
  
  static async delete<T>(url: string): Promise<T> {
    return this.request<T>(url, { method: 'DELETE' });
  }
}

// Token management
export const TokenManager = {
  setTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
  },
  
  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  },
  
  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  },
  
  clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },
  
  setUser(user: any) {
    localStorage.setItem('user', JSON.stringify(user));
  },
  
  getUser(): any | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

// Helper function to handle unauthorized errors
const handleUnauthorized = () => {
  TokenManager.clearTokens();
  window.location.href = '/login';
};

// Axios-like API instance for easier usage
export const api = {
  get: async (endpoint: string) => {
    const token = TokenManager.getAccessToken();
    const response = await fetch(`${API_BASE_URL}/api/v1${endpoint}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    
    if (response.status === 401) {
      handleUnauthorized();
      throw { detail: 'Session expired. Please login again.' };
    }
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
      throw error;
    }
    
    return response.json();
  },
  
  post: async (endpoint: string, data: any) => {
    const token = TokenManager.getAccessToken();
    const response = await fetch(`${API_BASE_URL}/api/v1${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    
    if (response.status === 401) {
      handleUnauthorized();
      throw { detail: 'Session expired. Please login again.' };
    }
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
      throw error;
    }
    
    return response.json();
  },
  
  put: async (endpoint: string, data: any) => {
    const token = TokenManager.getAccessToken();
    const response = await fetch(`${API_BASE_URL}/api/v1${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    
    if (response.status === 401) {
      handleUnauthorized();
      throw { detail: 'Session expired. Please login again.' };
    }
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
      throw error;
    }
    
    return response.json();
  },
  
  delete: async (endpoint: string) => {
    const token = TokenManager.getAccessToken();
    const response = await fetch(`${API_BASE_URL}/api/v1${endpoint}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    
    if (response.status === 401) {
      handleUnauthorized();
      throw { detail: 'Session expired. Please login again.' };
    }
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
      throw error;
    }
    
    // Handle 204 No Content responses
    if (response.status === 204) {
      return null;
    }
    
    return response.json();
  },
};
