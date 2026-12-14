
import api from "./api";

const staffService = {
    getAll: async () => (await api.get("/staff")).data,

    getById: async (id) =>
        (await api.get(`/staff/${id}`)).data,

    create: async (data) =>
        (await api.post("/staff", data)).data,

    update: async (id, data) =>
        (await api.put(`/staff/${id}`, data)).data,

    delete: async (id) =>
        (await api.delete(`/staff/${id}`)).data
};

export default staffService;
