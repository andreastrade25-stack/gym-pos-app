const BASE = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  // Auth
  login: (pin: string) => request<any>("/auth/login", { method: "POST", body: JSON.stringify({ pin }) }),

  // Members
  getMembers: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/members${qs}`);
  },
  getMember: (id: number) => request<any>(`/members/${id}`),
  getMemberByCode: (code: string) => request<any>(`/members/code/${code}`),
  createMember: (data: any) => request<any>("/members", { method: "POST", body: JSON.stringify(data) }),
  updateMember: (id: number, data: any) => request<any>(`/members/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  // Memberships
  getPlans: () => request<any[]>("/memberships/plans"),
  purchaseMembership: (data: any) => request<any>("/memberships/purchase", { method: "POST", body: JSON.stringify(data) }),
  getMemberMemberships: (memberId: number) => request<any[]>(`/memberships/member/${memberId}`),

  // Visits
  getTodayVisits: () => request<any[]>("/visits/today"),
  checkIn: (data: any) => request<any>("/visits/checkin", { method: "POST", body: JSON.stringify(data) }),
  checkOut: (id: number) => request<any>(`/visits/checkout/${id}`, { method: "PUT" }),
  getVisitStats: () => request<any>("/visits/stats"),

  // Products
  getProducts: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/products${qs}`);
  },
  getCategories: () => request<any[]>("/products/categories"),
  createProduct: (data: any) => request<any>("/products", { method: "POST", body: JSON.stringify(data) }),
  updateProduct: (id: number, data: any) => request<any>(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  createCategory: (data: any) => request<any>("/products/categories", { method: "POST", body: JSON.stringify(data) }),
  updateCategory: (id: number, data: any) => request<any>(`/products/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  sellProducts: (data: any) => request<any>("/products/sell", { method: "POST", body: JSON.stringify(data) }),

  // Staff
  getStaff: () => request<any[]>("/staff"),
  createStaff: (data: any) => request<any>("/staff", { method: "POST", body: JSON.stringify(data) }),
  updateStaff: (id: number, data: any) => request<any>(`/staff/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteStaff: (id: number) => request<any>(`/staff/${id}`, { method: "DELETE" }),

  // Dashboard
  getDashboardStats: () => request<any>("/dashboard/stats"),
  getTransactions: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/dashboard/transactions${qs}`);
  },
};
