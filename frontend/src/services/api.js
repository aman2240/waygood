const API_BASE_URL = "http://localhost:4000/api";

// Decode JWT token to extract user ID
export const decodeToken = (token) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
};

export const api = {
  // Auth endpoints
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }
    return data;
  },

  signup: async (fullName, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Registration failed");
    }
    return data;
  },

  // University endpoints
  getUniversities: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.country) params.append("country", filters.country);
    if (filters.q) params.append("q", filters.q);
    if (filters.partnerType) params.append("partnerType", filters.partnerType);
    if (filters.scholarshipAvailable !== undefined) params.append("scholarshipAvailable", filters.scholarshipAvailable);
    if (filters.sortBy) params.append("sortBy", filters.sortBy || "popular");
    if (filters.page) params.append("page", filters.page || 1);
    if (filters.limit) params.append("limit", filters.limit || 10);

    const response = await fetch(`${API_BASE_URL}/universities?${params}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch universities");
    }
    return data;
  },

  getPopularUniversities: async () => {
    const response = await fetch(`${API_BASE_URL}/universities/popular`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch popular universities");
    }
    return data;
  },

  // Program endpoints
  getPrograms: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.country) params.append("country", filters.country);
    if (filters.q) params.append("q", filters.q);
    if (filters.field) params.append("field", filters.field);
    if (filters.degreeLevel) params.append("degreeLevel", filters.degreeLevel);
    if (filters.intake) params.append("intake", filters.intake);
    if (filters.maxTuition) params.append("maxTuition", filters.maxTuition);
    if (filters.scholarshipAvailable !== undefined) params.append("scholarshipAvailable", filters.scholarshipAvailable);
    if (filters.sortBy) params.append("sortBy", filters.sortBy || "relevance");
    if (filters.page) params.append("page", filters.page || 1);
    if (filters.limit) params.append("limit", filters.limit || 10);

    const response = await fetch(`${API_BASE_URL}/programs?${params}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch programs");
    }
    return data;
  },

  // Recommendations endpoint
  getRecommendations: async (studentId, token) => {
    const response = await fetch(`${API_BASE_URL}/recommendations/${studentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch recommendations");
    }
    return data;
  },

  // Application endpoints
  getApplications: async (token, filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append("status", filters.status);
    if (filters.destinationCountry) params.append("destinationCountry", filters.destinationCountry);
    if (filters.intake) params.append("intake", filters.intake);
    if (filters.page) params.append("page", filters.page || 1);
    if (filters.limit) params.append("limit", filters.limit || 10);
    if (filters.sortBy) params.append("sortBy", filters.sortBy);

    const response = await fetch(`${API_BASE_URL}/applications?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch applications");
    }
    return data;
  },

  createApplication: async (appData, token) => {
    const response = await fetch(`${API_BASE_URL}/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(appData),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to create application");
    }
    return data;
  },

  updateApplicationStatus: async (appId, status, token) => {
    const response = await fetch(`${API_BASE_URL}/applications/${appId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to update application");
    }
    return data;
  },

  // Dashboard endpoints
  getDashboard: async (token) => {
    const response = await fetch(`${API_BASE_URL}/dashboard/overview`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch dashboard");
    }
    return data;
  },

  getUserDashboard: async (token) => {
    const response = await fetch(`${API_BASE_URL}/dashboard/user`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch user dashboard");
    }
    return data;
  },
};
