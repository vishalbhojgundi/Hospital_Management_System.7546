
import api from "./api";

const appointmentService = {
    getAll: async () => {
        const response = await api.get("/appointments");
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/appointments/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post("/appointments", data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/appointments/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/appointments/${id}`);
        return response.data;
    },

    getDoctorApproval: async (token) => {
        const response = await api.get(`/appointments/approval/${encodeURIComponent(token)}`);
        return response.data;
    },

    submitDoctorDecision: async (token, decision) => {
        const response = await api.post(
            `/appointments/approval/${encodeURIComponent(token)}`,
            { decision }
        );
        return response.data;
    }
};

export default appointmentService;
