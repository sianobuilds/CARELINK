const BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"\;

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${BASE}/api/v2${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `API Error ${response.status}`);
  }

  return response.json();
}

export const carelinkApi = {
  dashboard: () => request("/dashboard"),
  patients: () => request("/patients"),
  nurses: () => request("/nurses"),
  visits: () => request("/visits"),

  createPatient: (data: object) =>
    request("/patients", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  createNurse: (data: object) =>
    request("/nurses", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  createVisit: (data: object) =>
    request("/visits", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateVisit: (id: number, status: string, notes?: string) =>
    request(`/visits/${id}?status=${encodeURIComponent(status)}${
      notes ? `&notes=${encodeURIComponent(notes)}` : ""
    }`, { method: "PATCH" }),

  auditLogs: () => request("/audit-logs"),
};

export const carelinkExtendedApi = {
  matching: (patientId: number) =>
    request(`/matching/${patientId}`),

  careRecords: (patientId?: number) =>
    request(`/care-records${patientId ? `?patient_id=${patientId}` : ""}`),

  createCareRecord: (data: object) =>
    request("/care-records", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  documents: () => request("/documents"),

  createDocument: (data: object) =>
    request("/documents", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const carelinkExtendedApi = {
  matching: (patientId: number) =>
    request(`/matching/${patientId}`),

  careRecords: (patientId?: number) =>
    request(`/care-records${patientId ? `?patient_id=${patientId}` : ""}`),

  createCareRecord: (data: object) =>
    request("/care-records", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  documents: () => request("/documents"),

  createDocument: (data: object) =>
    request("/documents", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const carelinkBusinessApi = {
  plans: () => request("/subscriptions/plans"),
  subscriptions: () => request("/subscriptions"),
  subscribe: (plan: string) =>
    request("/subscriptions", {
      method: "POST",
      body: JSON.stringify({ plan }),
    }),

  applications: () => request("/applications"),
  applyNurse: (data: object) =>
    request("/applications", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  reviewApplication: (id: number, status: string) =>
    request(`/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  matchingRequests: () => request("/matching-requests"),
  createMatchingRequest: (data: object) =>
    request("/matching-requests", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  assignMatching: (id: number, nurseId: number) =>
    request(`/matching-requests/${id}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ nurse_id: nurseId }),
    }),

  members: () => request("/members"),
  createMember: (data: object) =>
    request("/members", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateMember: (id: number, active: boolean) =>
    request(`/members/${id}?active=${active}`, {
      method: "PATCH",
    }),

  notifications: () => request("/notifications"),
  createNotification: (data: object) =>
    request("/notifications", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const carelinkSecurityApi = {
  login: async (email: string, password: string) => {
    const r = await fetch(`${BASE}/api/v2/security/login`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({email,password})
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || "로그인 실패");
    return data;
  },

  me: async (token: string) => {
    const r = await fetch(`${BASE}/api/v2/security/me`, {
      headers: {Authorization:`Bearer ${token}`}
    });
    if (!r.ok) throw new Error("인증 실패");
    return r.json();
  }
};
