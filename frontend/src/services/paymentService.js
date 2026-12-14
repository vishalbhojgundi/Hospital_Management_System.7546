
import api from "./api";

const paymentService = {
    getAll: async () => (await api.get("/payments")).data,

    getById: async (id) =>
        (await api.get(`/payments/${id}`)).data,

    create: async (data) =>
        (await api.post("/payments", data)).data,

    update: async (id, data) =>
        (await api.put(`/payments/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/payments/${id}`)).data
};

export default paymentService;
