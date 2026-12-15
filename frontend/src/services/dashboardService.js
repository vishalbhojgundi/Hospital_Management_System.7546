
import api from "./api";

const dashboardService = {
    getDashboard: async () => {
        const response = await api.get("/dashboard/summary");
        return response.data;
    }
};

export default dashboardService;
