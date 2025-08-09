import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        throw new Error(error.response?.data?.detail || error.message || 'API request failed');
      }
    );
  }

  // Upload document
  async uploadDocument(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }

  // Chunk text
  async chunkText(text, strategy, params = {}) {
    const response = await this.client.post('/chunk', {
      text,
      strategy,
      params,
    });

    return response.data;
  }

  // Compare strategies
  async compareStrategies(text, strategies) {
    const response = await this.client.post('/compare', {
      text,
      strategies,
    });

    return response.data;
  }

  // Get recommendation
  async getRecommendation(text, documentType = null, useCase = 'general') {
    const response = await this.client.post('/recommend', {
      text,
      document_type: documentType,
      use_case: useCase,
    });

    return response.data;
  }

  // Get available strategies
  async getAvailableStrategies() {
    const response = await this.client.get('/strategies');
    return response.data;
  }

  // Export chunks
  async exportChunks(chunks, format = 'json', metadata = {}) {
    const formData = new FormData();
    formData.append('chunks', JSON.stringify(chunks));
    formData.append('format_type', format);
    formData.append('metadata', JSON.stringify(metadata));

    const response = await this.client.post('/export', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }

  // Health check
  async healthCheck() {
    const response = await this.client.get('/');
    return response.data;
  }
}

// Create singleton instance
const apiService = new ApiService();

export default apiService;
