
import api from "./api";

const dashboardService = {
    getDashboard: async () =>
        (await api.get("/dashboard")).data
};

export default dashboardService;
