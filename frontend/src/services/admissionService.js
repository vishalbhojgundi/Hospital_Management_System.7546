
import api from "./api";

const admissionService = {
    getAll: async () => (await api.get("/admissions")).data,

    getById: async (id) =>
        (await api.get(`/admissions/${id}`)).data,

    create: async (data) =>
        (await api.post("/admissions", data)).data,

    update: async (id, data) =>
        (await api.put(`/admissions/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/admissions/${id}`)).data
};

export default admissionService;
