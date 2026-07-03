import useAuthStore from '@/store/useAuthStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const apiCall = async (endpoint, options = {}) => {
  const token = useAuthStore.getState().token;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (response.status === 401 && token) {
      useAuthStore.getState().logout();

      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname + window.location.search;

        if (!currentPath.startsWith('/login')) {
          window.location.href = `/login?from=${encodeURIComponent(currentPath)}`;
        }
      }
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      message: 'Network error. Please check your connection.',
    };
  }
};

const uploadFile = async (endpoint, formData) => {
  const token = useAuthStore.getState().token;

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    const data = await response.json();

    if (response.status === 401 && token) {
      useAuthStore.getState().logout();

      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname + window.location.search;

        if (!currentPath.startsWith('/login')) {
          window.location.href = `/login?from=${encodeURIComponent(currentPath)}`;
        }
      }
    }

    return data;
  } catch (error) {
    console.error('Upload error:', error);
    return {
      success: false,
      message: 'Upload failed. Please try again.',
    };
  }
};

export const api = {
  get: (endpoint) => apiCall(endpoint, { method: 'GET' }),
  post: (endpoint, body) => apiCall(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
  }),
  put: (endpoint, body) => apiCall(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
  }),
  patch: (endpoint, body) => apiCall(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(body),
  }),
  delete: (endpoint) => apiCall(endpoint, { method: 'DELETE' }),
  upload: uploadFile,
};

export default api;