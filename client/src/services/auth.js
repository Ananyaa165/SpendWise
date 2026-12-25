import api from './api.js'

export async function registerUser(credentials) {
  const { data } = await api.post('/auth/register', credentials)
  return data
}

export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials)
  return data
}

export async function fetchCurrentUser(token) {
  const { data } = await api.get('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data
}
