const API_BASE_URL = 'http://localhost:8080';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('jwt_token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('jwt_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('jwt_token');
  }

  getToken() {
    return this.token || localStorage.getItem('jwt_token');
  }

  async login(username, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    this.setToken(data.token);
    return data;
  }

  async fetchWithAuth(endpoint, options = {}) {
    const token = this.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      this.clearToken();
      throw new Error('Session expired');
    }

    return response;
  }

  // User Service APIs
  async getUsers() {
    const response = await this.fetchWithAuth('/api/users');
    return response.json();
  }

  async getUser(id) {
    const response = await this.fetchWithAuth(`/api/users/${id}`);
    return response.json();
  }

  async createUser(user) {
    const response = await this.fetchWithAuth('/api/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
    return response.json();
  }

  async deleteUser(id) {
    await this.fetchWithAuth(`/api/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Product Service APIs
  async getProducts() {
    const response = await this.fetchWithAuth('/api/products');
    return response.json();
  }

  async getProduct(id) {
    const response = await this.fetchWithAuth(`/api/products/${id}`);
    return response.json();
  }

  async getProductsByCategory(category) {
    const response = await this.fetchWithAuth(`/api/products/category/${category}`);
    return response.json();
  }

  async createProduct(product) {
    const response = await this.fetchWithAuth('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    return response.json();
  }

  async deleteProduct(id) {
    await this.fetchWithAuth(`/api/products/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
