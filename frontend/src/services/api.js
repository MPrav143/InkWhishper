import axios from 'axios';

// Create axios instance with better error handling
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 second timeout
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`Response received: ${response.status}`);
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    
    let errorMessage = 'An unexpected error occurred';
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      errorMessage = 'Cannot connect to server. Please make sure the backend is running on port 5000.';
    } else if (error.code === 'NETWORK_ERROR') {
      errorMessage = 'Network error. Please check your connection.';
    } else if (error.response) {
      // Server responded with error status
      errorMessage = error.response.data?.error || `Server error: ${error.response.status}`;
    } else if (error.request) {
      // Request made but no response received
      errorMessage = 'No response from server. The backend might be down.';
    } else {
      errorMessage = error.message || 'Unknown error occurred';
    }
    
    // Create enhanced error object
    const enhancedError = new Error(errorMessage);
    enhancedError.originalError = error;
    enhancedError.status = error.response?.status;
    
    return Promise.reject(enhancedError);
  }
);

// File upload with FormData
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000, // Longer timeout for file uploads
  });
};

export const summarizeText = (text) => api.post('/summarize', { text });
export const generateFlashcards = (text) => api.post('/flashcards', { text });
export const generateQuestions = (text) => api.post('/questions', { text });
export const healthCheck = () => api.get('/health');

export default api;