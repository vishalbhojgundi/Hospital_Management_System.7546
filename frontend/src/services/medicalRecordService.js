
import api from "./api";

const medicalRecordService = {
    getAll: async () =>
        (await api.get("/medical-records")).data,

    getById: async (id) =>
        (await api.get(`/medical-records/${id}`)).data,

    create: async (data) =>
        (await api.post("/medical-records", data)).data,

    update: async (id, data) =>
        (await api.put(`/medical-records/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/medical-records/${id}`)).data
};

export default medicalRecordService;
