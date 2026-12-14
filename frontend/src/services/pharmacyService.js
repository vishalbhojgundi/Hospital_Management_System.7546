
import api from "./api";

const pharmacyService = {
    getAll: async () => (await api.get("/medicines")).data,

    getById: async (id) =>
        (await api.get(`/medicines/${id}`)).data,

    create: async (data) =>
        (await api.post("/medicines", data)).data,

    update: async (id, data) =>
        (await api.put(`/medicines/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/medicines/${id}`)).data
};

export default pharmacyService;
