
import api from "./api";

const doctorService = {
    getAll: async () => (await api.get("/doctors")).data,

    getById: async (id) =>
        (await api.get(`/doctors/${id}`)).data,

    create: async (data) =>
        (await api.post("/doctors", data)).data,

    update: async (id, data) =>
        (await api.put(`/doctors/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/doctors/${id}`)).data
};

export default doctorService;
