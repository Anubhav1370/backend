import API from './api';

export function register(payload) {
  return API.post('/auth/register', payload);
}

export function login(payload) {
  return API.post('/auth/login', payload);
}

export function fetchMe() {
  return API.get('/auth/me');
}
