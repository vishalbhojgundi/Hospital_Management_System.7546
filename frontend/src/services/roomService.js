
import api from "./api";

const roomService = {
    getAll: async () => (await api.get("/rooms")).data,

    getAvailable: async () => (await api.get("/rooms/available")).data,

    getById: async (id) => (await api.get(`/rooms/${id}`)).data,

    create: async (data) => (await api.post("/rooms", data)).data,

    update: async (id, data) =>
        (await api.put(`/rooms/${id}`, data)).data,

    delete: async (id) => (await api.delete(`/rooms/${id}`)).data
};

export default roomService;
