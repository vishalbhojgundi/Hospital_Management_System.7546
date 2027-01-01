import api from "./api";

const employeeService = {
  getAll: async () => {
    const response = await api.get("/employees");
    return response.data;
  },

  create: async (employeeData) => {
    const response = await api.post("/employees", employeeData);
    return response.data;
  },

  assignRole: async (employeeId, roleId) => {
    const response = await api.put(
      `/employees/${employeeId}/role/${roleId}`
    );
    return response.data;
  },

  updateStatus: async (employeeId, enabled) => {
    const response = await api.patch(
      `/employees/${employeeId}/status`,
      null,
      { params: { enabled } }
    );
    return response.data;
  },
};

export default employeeService;