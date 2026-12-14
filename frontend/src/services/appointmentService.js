
import api from "./api";

const appointmentService = {
    getAll: async () => (await api.get("/appointments")).data,

    getById: async (id) =>
        (await api.get(`/appointments/${id}`)).data,

    create: async (data) =>
        (await api.post("/appointments", data)).data,

    update: async (id, data) =>
        (await api.put(`/appointments/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/appointments/${id}`)).data
};

export default appointmentService;
