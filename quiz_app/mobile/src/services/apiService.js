import axios from 'axios';

const BASE_URL = 'http://localhost:8000'; // Change this to your backend URL

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  setAuthToken(token) {
    if (token) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  async login(username, password) {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    const response = await this.api.post('/token', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  async register(username, email, password) {
    const response = await this.api.post('/register', {
      username,
      email,
      password
    });
    return response.data;
  }

  async getUserProfile() {
    const response = await this.api.get('/progress');
    return response.data;
  }

  async getQuestions(category, difficulty, limit = 10) {
    const response = await this.api.get(`/questions/${category}/${difficulty}?limit=${limit}`);
    return response.data;
  }

  async submitQuiz(quizData) {
    const response = await this.api.post('/quiz/submit', quizData);
    return response.data;
  }

  async getProgress() {
    const response = await this.api.get('/progress');
    return response.data;
  }

  async getLeaderboard() {
    const response = await this.api.get('/leaderboard');
    return response.data;
  }
}

export const apiService = new ApiService();

