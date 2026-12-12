import api from "./api";

export const getEvents = async (userData) => {
    const response = await api.post("/events", userData);

    return response.data;
};
