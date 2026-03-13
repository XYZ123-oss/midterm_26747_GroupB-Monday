import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    }
})

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

api.interceptors.response.use(
    response => response,
    error => {
        const { response, config } = error
        console.error('API Error:', {
            url: config?.url,
            status: response?.status,
            data: response?.data,
            message: error.message
        })

        // Only log out on 401 (Unauthorized - invalid/expired token)
        // Do NOT log out on 403 (Forbidden) - this just means the user doesn't have permission for that specific resource
        if (response?.status === 401) {
            console.warn('Authentication failure (401) - clearing session')
            localStorage.removeItem('token')
            localStorage.removeItem('user')

            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login'
            }
        }
        // For 403 errors, just log and let the component handle it
        // Don't force logout as the user might have access to other parts of the app
        return Promise.reject(error)
    }
)

export default api
