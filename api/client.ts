import axios from 'axios';

export const API_BASE_URL = 'https://jsonplaceholder.org';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
  },
});
