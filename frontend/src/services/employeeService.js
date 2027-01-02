
import api from "./api";

const employeeService = {

    getAll: async () => {
        const response = await api.get("/employees");
        return response.data;
    },

    create: async (employeeData) => {
        const response = await api.post(
            "/employees",
            employeeData
        );
        return response.data;
    },

    assignRoles: async (employeeId, roleIds) => {
        const response = await api.put(
            `/employees/${employeeId}/roles`,
            roleIds
        );
        return response.data;
    },

    updateStatus: async (employeeId, enabled) => {
        const response = await api.patch(
            `/employees/${employeeId}/status`,
            null,
            {
                params: { enabled }
            }
        );
        return response.data;
    },

    remove: async (employeeId) => {
        const response = await api.delete(
            `/employees/${employeeId}`
        );
        return response.data;
    }

};

export default employeeService;
