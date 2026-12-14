
import api from "./api";

const billingService = {
    getAll: async () => (await api.get("/bills")).data,

    getById: async (id) =>
        (await api.get(`/bills/${id}`)).data,

    create: async (data) =>
        (await api.post("/bills", data)).data,

    update: async (id, data) =>
        (await api.put(`/bills/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/bills/${id}`)).data
};

export default billingService;
