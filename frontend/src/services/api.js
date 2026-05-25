// API Base URL. By default, Vite proxy redirects /api to http://localhost:8000.
// We fallback to localhost if it's running statically.
const BASE_URL = window.location.port === '5173' ? '' : 'http://localhost:8000';

async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage = `HTTP Error: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }
  return response.json();
}

export const api = {
  // User Profile
  getUser: async () => {
    const res = await fetch(`${BASE_URL}/api/user`);
    return handleResponse(res);
  },
  
  saveUser: async (userData) => {
    const res = await fetch(`${BASE_URL}/api/user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return handleResponse(res);
  },

  // Meal Logs
  recognizeMeal: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${BASE_URL}/api/meals/recognize`, {
      method: 'POST',
      body: formData, // Fetch automatically sets content-type to multipart/form-data with boundary
    });
    return handleResponse(res);
  },

  logMeal: async (mealData) => {
    const res = await fetch(`${BASE_URL}/api/meals/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mealData),
    });
    return handleResponse(res);
  },

  getMeals: async () => {
    const res = await fetch(`${BASE_URL}/api/meals`);
    return handleResponse(res);
  },

  deleteMeal: async (mealId) => {
    const res = await fetch(`${BASE_URL}/api/meals/${mealId}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Stats & Dashboard
  getDailyBudget: async (activityBurned = 0) => {
    const res = await fetch(`${BASE_URL}/api/stats/budget?activity_burned=${activityBurned}`);
    return handleResponse(res);
  },

  getWeightHistory: async () => {
    const res = await fetch(`${BASE_URL}/api/stats/weight`);
    return handleResponse(res);
  },

  addWeight: async (weight, dateStr = null) => {
    const body = { weight };
    if (dateStr) {
      body.recorded_at = dateStr;
    }
    const res = await fetch(`${BASE_URL}/api/stats/weight`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  },

  deleteWeight: async (weightId) => {
    const res = await fetch(`${BASE_URL}/api/stats/weight/${weightId}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },
  
  // Get full image url helper
  getImageUrl: (relativeUrl) => {
    if (!relativeUrl) return null;
    if (relativeUrl.startsWith('http')) return relativeUrl;
    return `${BASE_URL}${relativeUrl}`;
  }
};
export default api;
