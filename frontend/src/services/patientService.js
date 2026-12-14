
import api from "./api";

const patientService = {
    getAll: async () => (await api.get("/patients")).data,

    getById: async (id) =>
        (await api.get(`/patients/${id}`)).data,

    create: async (data) =>
        (await api.post("/patients", data)).data,

    update: async (id, data) =>
        (await api.put(`/patients/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/patients/${id}`)).data
};

export default patientService;
