
const API_BASE_URL = 'http://localhost:8081/api'

export async function apiRequest(endpoint, options = {}) {
    const token = sessionStorage.getItem('token')

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        console.error('API Error:', {
            endpoint,
            status: response.status,
            response: data
        })

        throw new Error(
            data.message ||
            data.error ||
            `Request failed with status ${response.status}`
        )
    }

    return data
}

export const loginUser = (credentials) =>
    apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    })

export const registerUser = (userData) =>
    apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    })
