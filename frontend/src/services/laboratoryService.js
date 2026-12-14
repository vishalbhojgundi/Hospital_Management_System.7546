
import api from "./api";

const laboratoryService = {
    getAll: async () => (await api.get("/lab-tests")).data,

    getById: async (id) =>
        (await api.get(`/lab-tests/${id}`)).data,

    create: async (data) =>
        (await api.post("/lab-tests", data)).data,

    update: async (id, data) =>
        (await api.put(`/lab-tests/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/lab-tests/${id}`)).data
};

export default laboratoryService;
