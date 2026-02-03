import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Employee API
export const employeeApi = {
  getAll: async () => {
    const { data } = await api.get('/employees');
    return data;
  },

  getById: async (id: number) => {
    const { data } = await api.get(`/employees/${id}`);
    return data;
  },

  create: async (employee: any) => {
    const { data } = await api.post('/employees', employee);
    return data;
  },

  update: async (id: number, employee: any) => {
    const { data } = await api.put(`/employees/${id}`, employee);
    return data;
  },

  delete: async (id: number) => {
    await api.delete(`/employees/${id}`);
  },
};

// Project API
export const projectApi = {
  getAll: async () => {
    const { data } = await api.get('/projects');
    return data;
  },

  getById: async (id: number) => {
    const { data } = await api.get(`/projects/${id}`);
    return data;
  },

  create: async (project: any) => {
    const { data } = await api.post('/projects', project);
    return data;
  },

  update: async (id: number, project: any) => {
    const { data } = await api.put(`/projects/${id}`, project);
    return data;
  },

  delete: async (id: number) => {
    await api.delete(`/projects/${id}`);
  },
};

// Allocation API
export const allocationApi = {
  getAll: async () => {
    const { data } = await api.get('/allocations');
    return data;
  },

  create: async (allocation: any) => {
    const { data } = await api.post('/allocations', allocation);
    return data;
  },

  update: async (id: number, allocation: any) => {
    const { data } = await api.put(`/allocations/${id}`, allocation);
    return data;
  },

  delete: async (id: number) => {
    await api.delete(`/allocations/${id}`);
  },
};

// Leave API
export const leaveApi = {
  getAll: async () => {
    const { data } = await api.get('/leaves');
    return data;
  },

  create: async (leave: any) => {
    const { data } = await api.post('/leaves', leave);
    return data;
  },

  update: async (id: number, leave: any) => {
    const { data } = await api.put(`/leaves/${id}`, leave);
    return data;
  },

  delete: async (id: number) => {
    await api.delete(`/leaves/${id}`);
  },
};

// Skills API
export const skillsApi = {
  getSummary: async () => {
    const { data } = await api.get('/skills/summary');
    return data;
  },

  getEmployeesBySkill: async (skill: string) => {
    const { data } = await api.get(`/skills/${skill}/employees`);
    return data;
  },
};

export default api;