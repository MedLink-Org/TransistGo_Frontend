import axios from "axios";

const api = axios.create({
    baseURL: "https://transist-go-backend-git-main-jenissi-ezichis-projects.vercel.app", // swap to your deployed backend URL later
    headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response && error.response.status;
        const isLoginRequest = error.config?.url?.includes("/auth/login");
        if (status === 401 && !isLoginRequest) {
            console.warn('Session expired. Redirecting to login...');
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            localStorage.removeItem('role');
            sessionStorage.removeItem('role');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;

export const loginUser = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
};

export const registerUser = async (name, email, password, role) => {
    const response = await api.post("/auth/register", { name, email, password, role });
    return response.data;
};



export const getTrips = async () => {
    const response = await api.get("/api/trips");
    return response.data;
};

export const bookTicket = async (trip_id) => {
    const response = await api.post("/api/ticket", { trip_id });
    return response.data;
};

export const getMyTickets = async () => {
    const response = await api.get("/api/ticket/mine");
    return response.data;
};

export const cancelTicket = async (ticketId) => {
    const response = await api.delete(`/api/ticket/${ticketId}`);
    return response.data;
};


export const getMyTrips = async () => {
    const res = await api.get('/api/trips/mine');
    return res.data;
};

export const updateTripStatus = async (tripId, status) => {
    const res = await api.patch(`/api/trips/${tripId}/status`, { status });
    return res.data;
};

export const getTripPassengers = async (tripId) => {
    const res = await api.get(`/api/trips/${tripId}/passengers`);
    return res.data;
};