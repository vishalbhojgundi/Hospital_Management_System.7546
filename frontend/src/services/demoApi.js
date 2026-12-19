const STORAGE_PREFIX = "hms_demo_";

const initialData = {
    patients: [
        {
            id: 1,
            firstName: "Rahul",
            lastName: "Sharma",
            gender: "MALE",
            phone: "9876543210",
            email: "rahul@example.com",
            bloodGroup: "O+",
            address: "Bengaluru"
        },
        {
            id: 2,
            firstName: "Priya",
            lastName: "Patil",
            gender: "FEMALE",
            phone: "9876543211",
            email: "priya@example.com",
            bloodGroup: "A+",
            address: "Mysuru"
        }
    ],

    doctors: [
        {
            id: 1,
            name: "Dr. Anil Kumar",
            specialization: "Cardiology",
            phone: "9876543212",
            email: "anil@hospital.com"
        },
        {
            id: 2,
            name: "Dr. Sneha Rao",
            specialization: "Neurology",
            phone: "9876543213",
            email: "sneha@hospital.com"
        }
    ],

    appointments: [],
    admissions: [],
    bills: [],
    payments: [],
    "lab-tests": [],
    "medical-records": [],
    rooms: [],
    staff: []
};

const getData = (resource) => {
    const saved = localStorage.getItem(STORAGE_PREFIX + resource);

    if (saved) {
        return JSON.parse(saved);
    }

    return initialData[resource] || [];
};

const saveData = (resource, data) => {
    localStorage.setItem(
        STORAGE_PREFIX + resource,
        JSON.stringify(data)
    );
};

const demoApi = async (config) => {
    const method = (config.method || "get").toLowerCase();

    const url = new URL(
        config.url,
        "http://demo.local"
    );

    const parts = url.pathname
        .replace(/^\/api\/?/, "")
        .split("/")
        .filter(Boolean);

    const resource = parts[0];
    const id = parts[1];

    let result;

    if (resource === "auth" && id === "login" && method === "post") {
        const body = JSON.parse(config.data || "{}");

        if (
            body.email !== "admin@hospital.com" ||
            body.password !== "Admin@123"
        ) {
            throw {
                response: {
                    status: 401,
                    data: { message: "Invalid demo credentials" }
                },
                message: "Invalid demo credentials"
            };
        }

        result = {
            accessToken: "hms-demo-token",
            user: {
                id: 1,
                username: "Demo Admin",
                email: "admin@hospital.com",
                role: "ADMIN"
            }
        };
    } else if (resource === "dashboard") {
        const patients = getData("patients");
        const doctors = getData("doctors");
        const appointments = getData("appointments");
        const admissions = getData("admissions");

        result = {
            totalPatients: patients.length,
            totalDoctors: doctors.length,
            totalAppointments: appointments.length,
            totalAdmissions: admissions.length
        };
    } else if (resource) {
        let records = getData(resource);

        if (resource === "rooms" && id === "available") {
            result = records.filter(
                room => room.status === "AVAILABLE"
            );
        } else if (method === "get" && id) {
            result = records.find(
                item => String(item.id) === String(id)
            );

            if (!result) {
                throw {
                    response: {
                        status: 404,
                        data: { message: "Record not found" }
                    }
                };
            }
        } else if (method === "get") {
            result = records;
        } else if (method === "post") {
            const body = JSON.parse(config.data || "{}");

            const newRecord = {
                ...body,
                id: Date.now()
            };

            records.push(newRecord);
            saveData(resource, records);
            result = newRecord;
        } else if (method === "put") {
            const body = JSON.parse(config.data || "{}");

            records = records.map(item =>
                String(item.id) === String(id)
                    ? { ...item, ...body, id: item.id }
                    : item
            );

            saveData(resource, records);
            result = records.find(
                item => String(item.id) === String(id)
            );
        } else if (method === "delete") {
            records = records.filter(
                item => String(item.id) !== String(id)
            );

            saveData(resource, records);
            result = { message: "Deleted successfully" };
        }
    }

    return {
        data: result,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
        request: {}
    };
};

export default demoApi;
